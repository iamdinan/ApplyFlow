"use client";

import { useRef, useState, type MouseEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { Badge, Box, Group, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { changeStatus } from "@/actions/applications";
import {
  applyOverrides,
  groupByStatus,
  type BoardCard,
  type CardOverride,
} from "@/lib/board";
import {
  APPLICATION_STATUSES,
  STATUS_COLORS,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/constants";
import { BoardCardView } from "./board-card";
import classes from "./board.module.css";

function isStatus(id: unknown): id is ApplicationStatus {
  return APPLICATION_STATUSES.some((s) => s === id);
}

// Pointer: the column under the pointer. Keyboard has no pointer, so fall
// back to the column the dragged card overlaps most.
const collisionDetection: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length > 0 ? hits : rectIntersection(args);
};

// Left/right arrows jump a whole column; up/down do nothing (no manual order).
const coordinateGetter: KeyboardCoordinateGetter = (event, { context, currentCoordinates }) => {
  const step = event.code === "ArrowRight" ? 1 : event.code === "ArrowLeft" ? -1 : 0;
  if (step === 0) return undefined;
  event.preventDefault();

  const { over, active, droppableRects, collisionRect } = context;
  const fromId: unknown = over?.id ?? active?.data.current?.status;
  if (!isStatus(fromId) || !collisionRect) return undefined;
  const target = APPLICATION_STATUSES[APPLICATION_STATUSES.indexOf(fromId) + step];
  const rect = target ? droppableRects.get(target) : undefined;
  if (!rect) return undefined;
  return {
    x: rect.left + (rect.width - collisionRect.width) / 2,
    y: currentCoordinates.y,
  };
};

type Move = CardOverride & { pending: boolean };

export function Board({ cards: serverCards }: { cards: BoardCard[] }) {
  // Optimistic moves on top of the server's cards. A move stays until fresh
  // server data arrives after it is confirmed; a failed move is dropped,
  // which puts the card back.
  const [moves, setMoves] = useState<ReadonlyMap<string, Move>>(new Map());
  const [prevServerCards, setPrevServerCards] = useState(serverCards);
  if (serverCards !== prevServerCards) {
    setPrevServerCards(serverCards);
    setMoves((current) => new Map([...current].filter(([, move]) => move.pending)));
  }

  const cards = applyOverrides(serverCards, moves);
  const columns = groupByStatus(cards);
  const [activeId, setActiveId] = useState<string | null>(null);
  // A drop can end with a click on the card underneath; don't navigate then.
  const suppressClick = useRef(false);

  const sensors = useSensors(
    // Mouse: drag after 6px so a click still opens the card.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Touch: press and hold, so swiping still scrolls the columns.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, {
      // Enter stays "open card"; Space picks up and drops.
      keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] },
      coordinateGetter,
    }),
  );

  const byId = new Map(cards.map((c) => [c.id, c]));
  const activeCard = activeId ? byId.get(activeId) : undefined;

  const announcements: Announcements = {
    onDragStart: ({ active }) =>
      `Picked up ${byId.get(String(active.id))?.company ?? "card"}. Use left and right arrows to change column, space to drop, escape to cancel.`,
    onDragOver: ({ over }) =>
      isStatus(over?.id) ? `Over ${STATUS_LABELS[over.id]}.` : "Not over a column.",
    onDragEnd: ({ active, over }) =>
      isStatus(over?.id)
        ? `Dropped ${byId.get(String(active.id))?.company ?? "card"} in ${STATUS_LABELS[over.id]}.`
        : "Dropped. Status unchanged.",
    onDragCancel: () => "Move cancelled. Status unchanged.",
  };

  function endDrag() {
    setActiveId(null);
    suppressClick.current = true;
    setTimeout(() => {
      suppressClick.current = false;
    }, 0);
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    endDrag();
    const card = byId.get(String(event.active.id));
    const to = event.over?.id;
    if (!card || !isStatus(to) || to === card.status) return;

    const updateMove = (fn: (next: Map<string, Move>) => void) =>
      setMoves((current) => {
        const next = new Map(current);
        fn(next);
        return next;
      });

    updateMove((next) => next.set(card.id, { status: to, updatedAt: new Date(), pending: true }));
    const result = await changeStatus({ applicationId: card.id, status: to });
    if (result.ok) {
      updateMove((next) => {
        const move = next.get(card.id);
        if (move) next.set(card.id, { ...move, pending: false });
      });
    } else {
      updateMove((next) => next.delete(card.id));
      notifications.show({
        color: "red",
        title: "Couldn't move card",
        message: result.error,
      });
    }
  }

  function handleCardClick(event: MouseEvent) {
    if (suppressClick.current) event.preventDefault();
  }

  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={collisionDetection}
      accessibility={{ announcements }}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={endDrag}
    >
      <Box className={classes.scroller}>
        <Group align="stretch" gap="md" wrap="nowrap" className={classes.columns}>
          {APPLICATION_STATUSES.map((status) => (
            <BoardColumn key={status} status={status} count={columns[status].length}>
              {columns[status].map((card) => (
                <DraggableCard
                  key={card.id}
                  card={card}
                  disabled={moves.get(card.id)?.pending ?? false}
                  onClick={handleCardClick}
                />
              ))}
            </BoardColumn>
          ))}
        </Group>
      </Box>
      <DragOverlay dropAnimation={null}>
        {activeCard ? (
          <div className={classes.overlay}>
            <BoardCardView card={activeCard} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function BoardColumn({
  status,
  count,
  children,
}: {
  status: ApplicationStatus;
  count: number;
  children: ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      className={classes.column}
      aria-label={`${STATUS_LABELS[status]}, ${count} ${count === 1 ? "application" : "applications"}`}
      data-over={isOver || undefined}
    >
      <Group justify="space-between" mb="sm" px={4}>
        <Group gap={8}>
          <Box className={classes.dot} bg={STATUS_COLORS[status]} />
          <Text fw={600} size="sm">
            {STATUS_LABELS[status]}
          </Text>
        </Group>
        <Badge size="sm" variant="light" color="gray" circle>
          {count}
        </Badge>
      </Group>
      <Stack gap="xs" className={classes.cards}>
        {count === 0 ? (
          <Text size="xs" c="dimmed" ta="center" className={classes.empty}>
            No applications
          </Text>
        ) : (
          children
        )}
      </Stack>
    </section>
  );
}

function DraggableCard({
  card,
  disabled,
  onClick,
}: {
  card: BoardCard;
  disabled: boolean;
  onClick: (event: MouseEvent) => void;
}) {
  const { setNodeRef, attributes, listeners, isDragging } = useDraggable({
    id: card.id,
    data: { status: card.status },
    disabled,
  });
  return (
    <Link
      ref={setNodeRef}
      href={`/applications/${card.id}`}
      className={classes.cardLink}
      data-dragging={isDragging || undefined}
      aria-busy={disabled || undefined}
      onClick={onClick}
      {...attributes}
      {...listeners}
      // Keep native link semantics (dnd-kit sets role="button").
      role={undefined}
    >
      <BoardCardView card={card} />
    </Link>
  );
}
