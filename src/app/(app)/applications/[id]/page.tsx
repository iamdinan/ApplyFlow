import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import {
  Anchor,
  Badge,
  Card,
  Grid,
  GridCol,
  Group,
  Skeleton,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { ContactsSection } from "@/components/applications/contacts-section";
import { InterviewsSection } from "@/components/applications/interviews-section";
import { LocalDate } from "@/components/applications/local-date";
import { NextActionCard } from "@/components/applications/next-action-card";
import { StatusSelect } from "@/components/applications/status-select";
import { StatusTimeline } from "@/components/applications/status-timeline";
import { LinkButton } from "@/components/layout/link-button";
import { PageHeader } from "@/components/layout/page-header";
import { db } from "@/db";
import { application, contact, interview, statusEvent } from "@/db/schema";
import { SOURCE_LABELS } from "@/lib/constants";
import { requireUser } from "@/lib/session";
import { idSchema } from "@/lib/validation";

export default function ApplicationDetailPage({
  params,
}: PageProps<"/applications/[id]">) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ApplicationDetail params={params} />
    </Suspense>
  );
}

async function ApplicationDetail({
  params,
}: {
  params: PageProps<"/applications/[id]">["params"];
}) {
  const user = await requireUser();
  const parsedId = idSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  // Ownership check first; children are read only for the user's own application.
  const [row] = await db
    .select()
    .from(application)
    .where(and(eq(application.id, parsedId.data), eq(application.userId, user.id)));
  if (!row) notFound();

  const [events, interviews, contacts] = await Promise.all([
    db
      .select({
        id: statusEvent.id,
        fromStatus: statusEvent.fromStatus,
        toStatus: statusEvent.toStatus,
        createdAt: statusEvent.createdAt,
      })
      .from(statusEvent)
      .where(eq(statusEvent.applicationId, row.id))
      .orderBy(desc(statusEvent.createdAt)),
    db
      .select({
        id: interview.id,
        round: interview.round,
        type: interview.type,
        scheduledAt: interview.scheduledAt,
        notes: interview.notes,
      })
      .from(interview)
      .where(eq(interview.applicationId, row.id))
      .orderBy(asc(interview.round), asc(interview.scheduledAt), asc(interview.createdAt)),
    db
      .select({
        id: contact.id,
        name: contact.name,
        role: contact.role,
        email: contact.email,
        linkedin: contact.linkedin,
      })
      .from(contact)
      .where(eq(contact.applicationId, row.id))
      .orderBy(asc(contact.createdAt)),
  ]);

  return (
    <>
      <PageHeader
        title={row.company}
        description={row.role}
        actions={
          <LinkButton href={`/applications/${row.id}/edit`} variant="default">
            Edit
          </LinkButton>
        }
      />
      <Grid gap="lg">
        <GridCol span={{ base: 12, md: 8 }}>
          <Stack gap="lg">
            <Card>
              <Group align="flex-end" gap="xl" wrap="wrap">
                <StatusSelect applicationId={row.id} status={row.status} />
                <Field label="Source">
                  <Badge variant="light" color="gray">
                    {SOURCE_LABELS[row.source]}
                  </Badge>
                </Field>
                <Field label="Applied">
                  <Text size="sm">
                    <LocalDate value={row.appliedAt} />
                  </Text>
                </Field>
                {row.resumeVersion && (
                  <Field label="Resume">
                    <Text size="sm">{row.resumeVersion}</Text>
                  </Field>
                )}
                {row.jobUrl && (
                  <Field label="Job posting">
                    <Anchor href={row.jobUrl} target="_blank" rel="noopener noreferrer" size="sm">
                      Open link ↗
                    </Anchor>
                  </Field>
                )}
              </Group>
            </Card>

            <InterviewsSection applicationId={row.id} interviews={interviews} />

            <ContactsSection applicationId={row.id} contacts={contacts} />

            <Card>
              <Title order={4} mb="sm">
                Notes
              </Title>
              {row.notes ? (
                <Text size="sm" style={{ whiteSpace: "pre-wrap" }}>
                  {row.notes}
                </Text>
              ) : (
                <Text size="sm" c="dimmed">
                  No notes yet. Add them from Edit.
                </Text>
              )}
            </Card>
          </Stack>
        </GridCol>

        <GridCol span={{ base: 12, md: 4 }}>
          <Stack gap="lg">
            <NextActionCard
              applicationId={row.id}
              at={row.nextActionAt}
              note={row.nextActionNote}
            />
            <Card>
              <Title order={4} mb="md">
                Timeline
              </Title>
              <StatusTimeline events={events} />
            </Card>
          </Stack>
        </GridCol>
      </Grid>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Text size="xs" c="dimmed" fw={500} mb={6}>
        {label}
      </Text>
      {children}
    </div>
  );
}

function DetailSkeleton() {
  return (
    <Stack gap="lg">
      <Skeleton height={32} width="40%" />
      <Skeleton height={16} width="25%" />
      <Grid gap="lg">
        <GridCol span={{ base: 12, md: 8 }}>
          <Stack gap="lg">
            <Skeleton height={96} />
            <Skeleton height={140} />
          </Stack>
        </GridCol>
        <GridCol span={{ base: 12, md: 4 }}>
          <Stack gap="lg">
            <Skeleton height={120} />
            <Skeleton height={200} />
          </Stack>
        </GridCol>
      </Grid>
    </Stack>
  );
}
