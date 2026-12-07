"use client";

import { Group, SegmentedControl, Text } from "@mantine/core";
import { useLocalStorage, useMounted } from "@mantine/hooks";
import {
  BOARD_VIEW_STORAGE_KEY,
  chooseBoardView,
  isBoardView,
  type BoardCard,
  type BoardView,
} from "@/lib/board";
import { Board } from "./board";
import { BoardViewsSkeleton } from "./board-views-skeleton";
import { ListView } from "./list-view";
import { useCardMoves } from "./use-card-moves";

const VIEW_OPTIONS: { value: BoardView; label: string }[] = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
];

const HINTS: Record<BoardView, string> = {
  board: "Drag a card to another column to change its status.",
  list: "Change a card's status with the select beside it.",
};

/**
 * List / Board switch. List is the default on every screen; a choice is
 * saved per device (decisions 017 and 018).
 */
export function BoardViews({ cards: serverCards }: { cards: BoardCard[] }) {
  // Moves live here so a pending one survives switching views.
  const moves = useCardMoves(serverCards);
  const mounted = useMounted();
  const [saved, setSaved] = useLocalStorage<BoardView | undefined>({
    key: BOARD_VIEW_STORAGE_KEY,
    getInitialValueInEffect: false,
    serialize: (value) => value ?? "",
    deserialize: (value) => (isBoardView(value) ? value : undefined),
  });

  // The server can't read the saved choice: show a placeholder until mounted
  // rather than flash the wrong view.
  if (!mounted) return <BoardViewsSkeleton />;

  const view = chooseBoardView(saved);

  return (
    <>
      <Group mb="md" gap="sm">
        <SegmentedControl
          aria-label="View"
          data={VIEW_OPTIONS}
          value={view}
          onChange={(value) => {
            if (isBoardView(value)) setSaved(value);
          }}
        />
        <Text size="sm" c="dimmed">
          {HINTS[view]}
        </Text>
      </Group>
      {view === "board" ? <Board {...moves} /> : <ListView {...moves} />}
    </>
  );
}
