"use client";

import { useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import dayjs from "dayjs";
import { Anchor, Badge, Button, Card, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { MarkDoneButton } from "@/components/applications/mark-done-button";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/constants";
import {
  groupNextActions,
  initialSectionMode,
  OVERDUE_COLLAPSE_AT,
  TODAY_PREVIEW_ROWS,
  visibleRows,
  type NextActionItem,
  type TodaySectionMode,
} from "@/lib/today";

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
        <TodaySection
          key={key}
          sectionKey={key}
          title={title}
          color={color}
          items={groups[key]}
        />
      ))}
    </Stack>
  );
}

type Section = (typeof SECTIONS)[number];

/**
 * Applies `update` and scrolls so `element` stays at the same spot on screen.
 * "Show less" sits below the rows it removes; without this the page keeps its
 * scroll position, the button jumps up out of view and the stats land under
 * the cursor.
 */
function keepInPlace(element: HTMLElement, update: () => void) {
  const before = element.getBoundingClientRect().top;
  flushSync(update); // render now, so the new position can be measured
  if (element.isConnected) window.scrollBy(0, element.getBoundingClientRect().top - before);
}

function TodaySection({
  sectionKey,
  title,
  color,
  items,
}: {
  sectionKey: Section["key"];
  title: Section["title"];
  color: Section["color"];
  items: NextActionItem[];
}) {
  const [mode, setMode] = useState<TodaySectionMode>(() =>
    initialSectionMode(sectionKey, items.length),
  );
  const overdue = sectionKey === "overdue";
  const rows = visibleRows(items, mode);
  const hasMore = items.length > TODAY_PREVIEW_ROWS;

  return (
    <section aria-label={title}>
      <Group gap="xs" mb="xs">
        <Text size="sm" fw={600} c={overdue ? "red" : undefined}>
          {title}
        </Text>
        <Badge size="sm" color={color} circle>
          {items.length}
        </Badge>
        {mode === "collapsed" ? (
          <Button size="compact-xs" variant="subtle" onClick={() => setMode("preview")}>
            Show
          </Button>
        ) : overdue && items.length > OVERDUE_COLLAPSE_AT ? (
          <Button size="compact-xs" variant="subtle" color="gray" onClick={() => setMode("collapsed")}>
            Hide
          </Button>
        ) : null}
      </Group>
      {rows.length > 0 && (
        <Stack gap="xs">
          {rows.map((item) => (
            <TodayRow key={item.id} item={item} overdue={overdue} />
          ))}
        </Stack>
      )}
      {mode !== "collapsed" && hasMore && (
        <Button
          size="compact-sm"
          variant="subtle"
          mt="xs"
          onClick={(event) =>
            mode === "all"
              ? keepInPlace(event.currentTarget, () => setMode("preview"))
              : setMode("all")
          }
        >
          {mode === "all" ? "Show less" : `Show all ${items.length}`}
        </Button>
      )}
    </section>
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
        {/* flex="none": the text wraps instead of squeezing the button. */}
        <MarkDoneButton applicationId={item.id} variant="light" flex="none" />
      </Group>
    </Card>
  );
}
