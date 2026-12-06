"use client";

import Link from "next/link";
import { Badge, Box, Group, Stack, Text } from "@mantine/core";
import { groupByStatus, type BoardCard } from "@/lib/board";
import {
  APPLICATION_STATUSES,
  STATUS_COLORS,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/constants";
import { BoardCardView } from "./board-card";
import classes from "./board.module.css";

export function Board({ cards }: { cards: BoardCard[] }) {
  const columns = groupByStatus(cards);

  return (
    <Box className={classes.scroller}>
      <Group align="flex-start" gap="md" wrap="nowrap" className={classes.columns}>
        {APPLICATION_STATUSES.map((status) => (
          <BoardColumn key={status} status={status} cards={columns[status]} />
        ))}
      </Group>
    </Box>
  );
}

function BoardColumn({ status, cards }: { status: ApplicationStatus; cards: BoardCard[] }) {
  return (
    <section className={classes.column} aria-label={STATUS_LABELS[status]}>
      <Group justify="space-between" mb="sm" px={4}>
        <Group gap={8}>
          <Box className={classes.dot} bg={STATUS_COLORS[status]} />
          <Text fw={600} size="sm">
            {STATUS_LABELS[status]}
          </Text>
        </Group>
        <Badge size="sm" variant="light" color="gray" circle>
          {cards.length}
        </Badge>
      </Group>
      <Stack gap="xs" className={classes.cards}>
        {cards.length === 0 ? (
          <Text size="xs" c="dimmed" ta="center" className={classes.empty}>
            No applications
          </Text>
        ) : (
          cards.map((card) => (
            <Link key={card.id} href={`/applications/${card.id}`} className={classes.cardLink}>
              <BoardCardView card={card} />
            </Link>
          ))
        )}
      </Stack>
    </section>
  );
}
