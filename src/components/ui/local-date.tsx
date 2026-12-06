"use client";

import dayjs from "dayjs";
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
