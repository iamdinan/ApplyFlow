"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dayjs from "dayjs";
import {
  Button,
  Card,
  Group,
  Select,
  SimpleGrid,
  Skeleton,
  Stack,
  TextInput,
  Textarea,
} from "@mantine/core";
import { DateInput } from "@mantine/dates";
import { schemaResolver, useForm } from "@mantine/form";
import { useMounted } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { createApplication, updateApplication } from "@/actions/applications";
import type { Application } from "@/db/schema";
import {
  SOURCE_OPTIONS,
  STATUS_OPTIONS,
  type ApplicationSource,
  type ApplicationStatus,
} from "@/lib/constants";
import { applicationSchema } from "@/lib/validation";

type ApplicationFormInitial = Pick<
  Application,
  | "company"
  | "role"
  | "status"
  | "source"
  | "jobUrl"
  | "appliedAt"
  | "resumeVersion"
  | "nextActionAt"
  | "nextActionNote"
  | "notes"
>;

type FormValues = {
  company: string;
  role: string;
  status: ApplicationStatus;
  source: ApplicationSource;
  jobUrl: string;
  appliedAt: string | null; // "YYYY-MM-DD" in the user's time zone
  resumeVersion: string;
  nextActionAt: string | null;
  nextActionNote: string;
  notes: string;
};

const toDateString = (d: Date | null) => (d ? dayjs(d).format("YYYY-MM-DD") : null);
// dayjs parses "YYYY-MM-DD" as local midnight (unlike new Date()).
const toLocalDate = (s: string | null) => (s ? dayjs(s).toDate() : null);

type ApplicationFormProps = {
  applicationId?: string;
  initial?: ApplicationFormInitial;
};

export function ApplicationForm(props: ApplicationFormProps) {
  // Dates depend on the browser's time zone, so render only on the client.
  const mounted = useMounted();
  if (!mounted) return <FormSkeleton />;
  return <ApplicationFormInner {...props} />;
}

function ApplicationFormInner({ applicationId, initial }: ApplicationFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    mode: "uncontrolled",
    initialValues: {
      company: initial?.company ?? "",
      role: initial?.role ?? "",
      status: initial?.status ?? "WISHLIST",
      source: initial?.source ?? "OTHER",
      jobUrl: initial?.jobUrl ?? "",
      appliedAt: toDateString(initial?.appliedAt ?? null),
      resumeVersion: initial?.resumeVersion ?? "",
      nextActionAt: toDateString(initial?.nextActionAt ?? null),
      nextActionNote: initial?.nextActionNote ?? "",
      notes: initial?.notes ?? "",
    },
    validate: schemaResolver(applicationSchema, { sync: true }),
  });

  async function handleSubmit(values: FormValues) {
    setSubmitting(true);
    const payload = {
      ...values,
      appliedAt: toLocalDate(values.appliedAt),
      nextActionAt: toLocalDate(values.nextActionAt),
    };
    const result = applicationId
      ? await updateApplication(applicationId, payload)
      : await createApplication(payload);

    if (!result.ok) {
      setSubmitting(false);
      notifications.show({ color: "red", title: "Couldn't save", message: result.error });
      return;
    }
    notifications.show({
      color: "green",
      message: applicationId ? "Application updated" : "Application added",
    });
    router.push(applicationId ? `/applications/${applicationId}` : "/board");
  }

  return (
    <form onSubmit={form.onSubmit(handleSubmit)} noValidate>
      <Card>
        <Stack gap="md">
          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <TextInput
              label="Company"
              required
              key={form.key("company")}
              {...form.getInputProps("company")}
            />
            <TextInput
              label="Role"
              required
              key={form.key("role")}
              {...form.getInputProps("role")}
            />
            <Select
              label="Status"
              data={STATUS_OPTIONS}
              allowDeselect={false}
              key={form.key("status")}
              {...form.getInputProps("status")}
            />
            <Select
              label="Source"
              data={SOURCE_OPTIONS}
              allowDeselect={false}
              key={form.key("source")}
              {...form.getInputProps("source")}
            />
            <TextInput
              label="Job URL"
              placeholder="https://"
              type="url"
              key={form.key("jobUrl")}
              {...form.getInputProps("jobUrl")}
            />
            <DateInput
              label="Applied date"
              placeholder="Not applied yet"
              clearable
              maxDate={dayjs().format("YYYY-MM-DD")}
              valueFormat="D MMM YYYY"
              key={form.key("appliedAt")}
              {...form.getInputProps("appliedAt")}
            />
            <TextInput
              label="Resume version"
              placeholder="e.g. v3-backend"
              key={form.key("resumeVersion")}
              {...form.getInputProps("resumeVersion")}
            />
          </SimpleGrid>

          <SimpleGrid cols={{ base: 1, sm: 2 }}>
            <DateInput
              label="Next action date"
              placeholder="None"
              clearable
              valueFormat="D MMM YYYY"
              key={form.key("nextActionAt")}
              {...form.getInputProps("nextActionAt")}
            />
            <TextInput
              label="Next action"
              placeholder="e.g. Follow up with recruiter"
              key={form.key("nextActionNote")}
              {...form.getInputProps("nextActionNote")}
            />
          </SimpleGrid>

          <Textarea
            label="Notes"
            autosize
            minRows={3}
            maxRows={12}
            key={form.key("notes")}
            {...form.getInputProps("notes")}
          />

          <Group justify="flex-end">
            <Button variant="default" onClick={() => router.back()} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {applicationId ? "Save changes" : "Add application"}
            </Button>
          </Group>
        </Stack>
      </Card>
    </form>
  );
}

export function FormSkeleton() {
  return (
    <Card>
      <Stack>
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} height={58} />
          ))}
        </SimpleGrid>
        <Skeleton height={90} />
      </Stack>
    </Card>
  );
}
