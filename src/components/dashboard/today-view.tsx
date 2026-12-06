"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { Anchor, Badge, Card, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { MarkDoneButton } from "@/components/applications/mark-done-button";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/constants";
import { groupNextActions, type NextActionItem } from "@/lib/today";

const SECTIONS = [
  { key: "overdue", title: "Overdue", color: "red" },
  { key: "today", title: "Today", color: "brand" },
  { key: "upcoming", title: "Next 7 days", color: "gray" },
] as const;

/** Next actions grouped Overdue / Today / Next 7 days in the browser's time zone. */
export function TodayView({ items }: { items: NextActionItem[] }) {
  const mounted = useMounted();

  return (
    <Card>
      <Title order={4} mb="md">
        Today
      </Title>
      {!mounted ? (
        <Stack gap="sm">
          <Skeleton height={48} />
          <Skeleton height={48} />
        </Stack>
      ) : (
        <TodayGroups items={items} />
      )}
    </Card>
  );
}

function TodayGroups({ items }: { items: NextActionItem[] }) {
  const groups = groupNextActions(items);
  const total = groups.overdue.length + groups.today.length + groups.upcoming.length;

  if (total === 0) {
    return (
      <Text size="sm" c="dimmed">
        Nothing due in the next 7 days. Set a next action on an application to see it here.
      </Text>
    );
  }

  return (
    <Stack gap="lg">
      {SECTIONS.filter(({ key }) => groups[key].length > 0).map(({ key, title, color }) => (
        <section key={key} aria-label={title}>
          <Group gap="xs" mb="xs">
            <Text size="sm" fw={600} c={key === "overdue" ? "red" : undefined}>
              {title}
            </Text>
            <Badge size="sm" color={color} circle>
              {groups[key].length}
            </Badge>
          </Group>
          <Stack gap="xs">
            {groups[key].map((item) => (
              <TodayRow key={item.id} item={item} overdue={key === "overdue"} />
            ))}
          </Stack>
        </section>
      ))}
    </Stack>
  );
}

function TodayRow({ item, overdue }: { item: NextActionItem; overdue: boolean }) {
  return (
    <Card withBorder shadow="none" padding="sm" radius="md">
      <Group justify="space-between" wrap="nowrap" align="center">
        <div style={{ minWidth: 0 }}>
          <Group gap={8} wrap="nowrap">
            <Anchor
              component={Link}
              href={`/applications/${item.id}`}
              size="sm"
              fw={600}
              c="bright"
              lineClamp={1}
            >
              {item.company}
            </Anchor>
            <Badge size="xs" color={STATUS_COLORS[item.status]}>
              {STATUS_LABELS[item.status]}
            </Badge>
          </Group>
          <Text size="xs" c="dimmed" lineClamp={1}>
            {item.role}
          </Text>
          <Text size="sm" mt={4} lineClamp={2}>
            <Text span size="sm" fw={500} c={overdue ? "red" : undefined}>
              {dayjs(item.nextActionAt).format("ddd D MMM")}
            </Text>
            {item.nextActionNote ? ` · ${item.nextActionNote}` : ""}
          </Text>
        </div>
        <MarkDoneButton applicationId={item.id} variant="light" />
      </Group>
    </Card>
  );
}
