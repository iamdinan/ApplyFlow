"use client";

import { Text, Timeline } from "@mantine/core";
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/constants";
import { LocalDate } from "./local-date";

export type TimelineEvent = {
  id: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  createdAt: Date;
};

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
