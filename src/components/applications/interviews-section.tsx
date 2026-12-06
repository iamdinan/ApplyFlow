"use client";

import { useState } from "react";
import dayjs from "dayjs";
import {
  Button,
  Card,
  Group,
  Modal,
  NumberInput,
  Select,
  Stack,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import { DateTimePicker } from "@mantine/dates";
import { schemaResolver, useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { createInterview, deleteInterview, updateInterview } from "@/actions/interviews";
import {
  INTERVIEW_TYPES,
  INTERVIEW_TYPE_LABELS,
  type InterviewType,
} from "@/lib/constants";
import { interviewSchema } from "@/lib/validation";
import { ConfirmDeleteButton } from "./confirm-delete-button";
import { LocalDate } from "./local-date";

export type InterviewItem = {
  id: string;
  round: number;
  type: InterviewType;
  scheduledAt: Date | null;
  notes: string | null;
};

type FormValues = {
  round: number | string;
  type: InterviewType;
  scheduledAt: string | null; // "YYYY-MM-DD HH:mm:ss" in the user's time zone
  notes: string;
};

const typeOptions = INTERVIEW_TYPES.map((value) => ({
  value,
  label: INTERVIEW_TYPE_LABELS[value],
}));

// null = closed, "new" = adding, otherwise the interview being edited.
type Editing = null | "new" | InterviewItem;

export function InterviewsSection({
  applicationId,
  interviews,
}: {
  applicationId: string;
  interviews: InterviewItem[];
}) {
  const [editing, setEditing] = useState<Editing>(null);
  const nextRound = Math.max(0, ...interviews.map((i) => i.round)) + 1;

  return (
    <Card>
      <Group justify="space-between" mb="sm">
        <Title order={4}>Interviews</Title>
        <Button size="xs" variant="light" onClick={() => setEditing("new")}>
          Add interview
        </Button>
      </Group>

      {interviews.length === 0 ? (
        <Text size="sm" c="dimmed">
          No interviews yet. Add one when a round is booked.
        </Text>
      ) : (
        <Stack gap="sm">
          {interviews.map((item) => (
            <Card key={item.id} withBorder padding="sm">
              <Group justify="space-between" align="flex-start" wrap="nowrap">
                <div>
                  <Text fw={600} size="sm">
                    Round {item.round} · {INTERVIEW_TYPE_LABELS[item.type]}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {item.scheduledAt ? (
                      <LocalDate value={item.scheduledAt} format="ddd D MMM YYYY, HH:mm" />
                    ) : (
                      "Not scheduled"
                    )}
                  </Text>
                  {item.notes && (
                    <Text size="sm" mt={6} style={{ whiteSpace: "pre-wrap" }}>
                      {item.notes}
                    </Text>
                  )}
                </div>
                <Group gap={4} wrap="nowrap">
                  <Button size="compact-xs" variant="subtle" onClick={() => setEditing(item)}>
                    Edit
                  </Button>
                  <ConfirmDeleteButton
                    title="Delete interview?"
                    message={`Round ${item.round} (${INTERVIEW_TYPE_LABELS[item.type]}) will be removed. This can't be undone.`}
                    successMessage="Interview deleted"
                    onConfirm={() => deleteInterview(item.id)}
                  />
                </Group>
              </Group>
            </Card>
          ))}
        </Stack>
      )}

      <Modal
        opened={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add interview" : "Edit interview"}
      >
        {editing !== null && (
          <InterviewForm
            applicationId={applicationId}
            interview={editing === "new" ? null : editing}
            defaultRound={nextRound}
            onDone={() => setEditing(null)}
          />
        )}
      </Modal>
    </Card>
  );
}

function InterviewForm({
  applicationId,
  interview,
  defaultRound,
  onDone,
}: {
  applicationId: string;
  interview: InterviewItem | null;
  defaultRound: number;
  onDone: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const form = useForm<FormValues>({
    mode: "uncontrolled",
    initialValues: {
      round: interview?.round ?? defaultRound,
      type: interview?.type ?? "OTHER",
      scheduledAt: interview?.scheduledAt
        ? dayjs(interview.scheduledAt).format("YYYY-MM-DD HH:mm:ss")
        : null,
      notes: interview?.notes ?? "",
    },
    validate: schemaResolver(interviewSchema, { sync: true }),
  });

  async function handleSubmit(values: FormValues) {
    setSubmitting(true);
    const payload = {
      ...values,
      // dayjs parses the picker string as local time (stored as UTC).
      scheduledAt: values.scheduledAt ? dayjs(values.scheduledAt).toDate() : null,
    };
    const result = interview
      ? await updateInterview(interview.id, payload)
      : await createInterview(applicationId, payload);
    setSubmitting(false);

    if (!result.ok) {
      notifications.show({ color: "red", title: "Couldn't save", message: result.error });
      return;
    }
    notifications.show({
      color: "green",
      message: interview ? "Interview updated" : "Interview added",
    });
    onDone();
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
      <Stack>
        <Group grow align="flex-start">
          <NumberInput
            label="Round"
            required
            min={1}
            max={20}
            allowDecimal={false}
            key={form.key("round")}
            {...form.getInputProps("round")}
          />
          <Select
            label="Type"
            data={typeOptions}
            allowDeselect={false}
            key={form.key("type")}
            {...form.getInputProps("type")}
          />
        </Group>
        <DateTimePicker
          label="Date and time"
          placeholder="Not scheduled"
          clearable
          valueFormat="ddd D MMM YYYY, HH:mm"
          key={form.key("scheduledAt")}
          {...form.getInputProps("scheduledAt")}
        />
        <Textarea
          label="Notes"
          autosize
          minRows={3}
          maxRows={10}
          key={form.key("notes")}
          {...form.getInputProps("notes")}
        />
        <Group justify="flex-end">
          <Button variant="default" onClick={onDone} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {interview ? "Save changes" : "Add interview"}
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
