"use client";

import { Text, Timeline } from "@mantine/core";
import { LocalDate } from "@/components/ui/local-date";
import type { StatusEvent } from "@/db/schema";
import { STATUS_LABELS } from "@/lib/constants";

type TimelineEvent = Pick<StatusEvent, "id" | "fromStatus" | "toStatus" | "createdAt">;

/** Status history, newest first. */
export function StatusTimeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        No status changes yet.
      </Text>
    );
  }
  return (
    <Timeline active={0} bulletSize={14} lineWidth={2}>
      {events.map((event) => (
        <Timeline.Item
          key={event.id}
          title={
            event.fromStatus
              ? `${STATUS_LABELS[event.fromStatus]} → ${STATUS_LABELS[event.toStatus]}`
              : `Added as ${STATUS_LABELS[event.toStatus]}`
          }
        >
          <Text size="xs" c="dimmed">
            <LocalDate value={event.createdAt} format="D MMM YYYY, HH:mm" />
          </Text>
        </Timeline.Item>
      ))}
    </Timeline>
  );
}
