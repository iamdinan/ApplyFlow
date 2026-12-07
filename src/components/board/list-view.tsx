"use client";

import Link from "next/link";
import { Accordion, Badge, Box, Card, Flex, Group, Select, Stack, Text } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  LIST_OPEN_STATUSES,
  applicationCountLabel,
  groupByStatus,
  type BoardCard,
} from "@/lib/board";
import {
  APPLICATION_STATUSES,
  STATUS_COLORS,
  STATUS_LABELS,
  STATUS_OPTIONS,
  isApplicationStatus,
} from "@/lib/constants";
import { CardDetails } from "./board-card";
import classes from "./board.module.css";
import type { CardMoves } from "./use-card-moves";

/**
 * Vertical view: one collapsible section per status, in board order. Status
 * changes come from the select on each card instead of dragging.
 */
export function ListView({ cards, isPending, moveCard }: CardMoves) {
  const sections = groupByStatus(cards);

  async function handleStatusChange(card: BoardCard, value: string | null) {
    if (!isApplicationStatus(value) || value === card.status) return;
    const result = await moveCard(card, value);
    if (result.ok) {
      notifications.show({
        color: "green",
        message: `Moved ${card.company} to ${STATUS_LABELS[value]}`,
      });
    } else {
      notifications.show({
        color: "red",
        title: "Couldn't change status",
        message: result.error,
      });
    }
  }

  return (
    <Accordion multiple defaultValue={LIST_OPEN_STATUSES} variant="separated">
      {APPLICATION_STATUSES.map((status) => {
        const count = sections[status].length;
        return (
          <Accordion.Item key={status} value={status}>
            <Accordion.Control
              aria-label={`${STATUS_LABELS[status]}, ${applicationCountLabel(count)}`}
            >
              <Group gap={8} wrap="nowrap">
                <Box className={classes.dot} bg={STATUS_COLORS[status]} />
                <Text fw={600} size="sm">
                  {STATUS_LABELS[status]}
                </Text>
                <Badge size="sm" variant="light" color="gray" circle>
                  {count}
                </Badge>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              {count === 0 ? (
                <Text size="xs" c="dimmed" ta="center" className={classes.empty}>
                  No applications
                </Text>
              ) : (
                <Stack gap="xs">
                  {sections[status].map((card) => (
                    <ListCard
                      key={card.id}
                      card={card}
                      pending={isPending(card.id)}
                      onStatusChange={(value) => handleStatusChange(card, value)}
                    />
                  ))}
                </Stack>
              )}
            </Accordion.Panel>
          </Accordion.Item>
        );
      })}
    </Accordion>
  );
}

function ListCard({
  card,
  pending,
  onStatusChange,
}: {
  card: BoardCard;
  pending: boolean;
  onStatusChange: (value: string | null) => void;
}) {
  return (
    <Card withBorder padding="sm" radius="md" aria-busy={pending || undefined}>
      <Flex
        gap="sm"
        direction={{ base: "column", xs: "row" }}
        align={{ base: "stretch", xs: "flex-start" }}
      >
        <Link href={`/applications/${card.id}`} className={classes.listCardLink}>
          <CardDetails card={card} />
        </Link>
        <Select
          size="xs"
          w={{ base: "100%", xs: 150 }}
          aria-label={`Status of ${card.company}, ${card.role}`}
          data={STATUS_OPTIONS}
          value={card.status}
          onChange={onStatusChange}
          allowDeselect={false}
          disabled={pending}
        />
      </Flex>
    </Card>
  );
}
