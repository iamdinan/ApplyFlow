"use client";

import Link from "next/link";
import dayjs from "dayjs";
import { Button, Card, Group, Text, Title } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { LocalDate } from "./local-date";
import { MarkDoneButton } from "./mark-done-button";

export function NextActionCard({
  applicationId,
  at,
  note,
}: {
  applicationId: string;
  at: Date | null;
  note: string | null;
}) {
  const mounted = useMounted();
  const editHref = `/applications/${applicationId}/edit`;

  const overdue = mounted && at !== null && dayjs(at).isBefore(dayjs().startOf("day"));

  return (
    <Card>
      <Title order={4} mb="sm">
        Next action
      </Title>
      {at || note ? (
        <>
          {at && (
            <Text size="sm" fw={600} c={overdue ? "red" : undefined}>
              <LocalDate value={at} format="ddd D MMM YYYY" />
              {overdue ? " · overdue" : ""}
            </Text>
          )}
          {note && (
            <Text size="sm" mt={4} style={{ whiteSpace: "pre-wrap" }}>
              {note}
            </Text>
          )}
          <Group mt="md" gap="xs">
            <MarkDoneButton applicationId={applicationId} />
            <Button size="xs" variant="default" component={Link} href={editHref}>
              Edit
            </Button>
          </Group>
        </>
      ) : (
        <>
          <Text size="sm" c="dimmed">
            Nothing planned. Set a date and note for your next step.
          </Text>
          <Button size="xs" variant="default" mt="md" component={Link} href={editHref}>
            Set next action
          </Button>
        </>
      )}
    </Card>
  );
}
