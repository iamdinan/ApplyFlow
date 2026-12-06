"use client";

import dayjs from "dayjs";
import { Text } from "@mantine/core";
import { useMounted } from "@mantine/hooks";

// Timestamps are stored UTC and shown in the browser's time zone (AGENTS.md
// rule 6). The server render doesn't know that zone, so text fills in after
// mount.

export function LocalDate({
  value,
  format = "D MMM YYYY",
}: {
  value: Date | null;
  format?: string;
}) {
  const mounted = useMounted();
  if (!value) return <>—</>;
  return (
    <time dateTime={value.toISOString()}>
      {mounted ? dayjs(value).format(format) : " "}
    </time>
  );
}

/** Next action date + note; red when the date is before today. */
export function NextAction({ at, note }: { at: Date | null; note: string | null }) {
  const mounted = useMounted();
  if (!at) return <Text size="sm" c="dimmed">—</Text>;
  const overdue = mounted && dayjs(at).isBefore(dayjs().startOf("day"));
  return (
    <div>
      <Text size="sm" fw={500} c={overdue ? "red" : undefined}>
        <LocalDate value={at} />
        {overdue ? " · overdue" : ""}
      </Text>
      {note && (
        <Text size="xs" c="dimmed" lineClamp={1}>
          {note}
        </Text>
      )}
    </div>
  );
}
