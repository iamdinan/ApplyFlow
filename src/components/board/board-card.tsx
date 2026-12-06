"use client";

import dayjs from "dayjs";
import { Badge, Card, Group, Text } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { daysSince, daysSinceLabel, type BoardCard } from "@/lib/board";
import { SOURCE_LABELS } from "@/lib/constants";

/** Card content. Dates depend on the browser's time zone, so they fill in after mount. */
export function BoardCardView({ card }: { card: BoardCard }) {
  const mounted = useMounted();
  const overdue =
    mounted &&
    card.nextActionAt !== null &&
    dayjs(card.nextActionAt).isBefore(dayjs().startOf("day"));

  return (
    <Card withBorder padding="sm" radius="md">
      <Text fw={600} size="sm" lineClamp={1}>
        {card.company}
      </Text>
      <Text size="xs" c="dimmed" lineClamp={1}>
        {card.role}
      </Text>
      <Group gap={6} mt="xs" justify="space-between" wrap="nowrap">
        <Badge size="xs" variant="light" color="gray">
          {SOURCE_LABELS[card.source]}
        </Badge>
        <Text size="xs" c="dimmed">
          {card.appliedAt
            ? mounted
              ? daysSinceLabel(daysSince(card.appliedAt))
              : " "
            : "Not applied"}
        </Text>
      </Group>
      {card.nextActionAt && (
        <Text size="xs" mt={6} fw={500} c={overdue ? "red" : undefined} lineClamp={1}>
          {mounted ? `Next: ${dayjs(card.nextActionAt).format("D MMM")}` : " "}
          {overdue ? " · overdue" : ""}
          {card.nextActionNote ? ` · ${card.nextActionNote}` : ""}
        </Text>
      )}
    </Card>
  );
}
