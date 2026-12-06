import { Suspense } from "react";
import { and, asc, eq, isNotNull, lte, notInArray } from "drizzle-orm";
import { Card, Grid, GridCol, SimpleGrid, Skeleton, Stack, Text, Title } from "@mantine/core";
import { SourceChart } from "@/components/dashboard/source-chart";
import { StatCards } from "@/components/dashboard/stat-cards";
import { TodayView } from "@/components/dashboard/today-view";
import { WeeklyChart } from "@/components/dashboard/weekly-chart";
import { LinkButton } from "@/components/layout/link-button";
import { PageHeader } from "@/components/layout/page-header";
import { db } from "@/db";
import { application, statusEvent } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { computeStats } from "@/lib/stats";
import { TODAY_EXCLUDED_STATUSES, todayQueryUpperBound } from "@/lib/today";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="What needs doing next, and how it's going." />
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}

async function DashboardContent() {
  const user = await requireUser();

  const [apps, events, nextActions] = await Promise.all([
    db
      .select({
        id: application.id,
        status: application.status,
        source: application.source,
        appliedAt: application.appliedAt,
      })
      .from(application)
      .where(eq(application.userId, user.id)),
    // Events of the user's applications only (scoped through the parent).
    db
      .selectDistinct({ applicationId: statusEvent.applicationId, toStatus: statusEvent.toStatus })
      .from(statusEvent)
      .innerJoin(application, eq(statusEvent.applicationId, application.id))
      .where(eq(application.userId, user.id)),
    db
      .select({
        id: application.id,
        company: application.company,
        role: application.role,
        status: application.status,
        nextActionAt: application.nextActionAt,
        nextActionNote: application.nextActionNote,
      })
      .from(application)
      .where(
        and(
          eq(application.userId, user.id),
          isNotNull(application.nextActionAt),
          notInArray(application.status, [...TODAY_EXCLUDED_STATUSES]),
          // Exact local-day grouping happens in the browser (TodayView).
          lte(application.nextActionAt, todayQueryUpperBound()),
        ),
      )
      .orderBy(asc(application.nextActionAt)),
  ]);

  if (apps.length === 0) return <EmptyState />;

  const stats = computeStats(apps, events);
  const appliedAt = apps.flatMap((a) => (a.appliedAt ? [a.appliedAt] : []));

  return (
    <Stack gap="lg">
      <TodayView
        items={nextActions.flatMap((a) =>
          a.nextActionAt ? [{ ...a, nextActionAt: a.nextActionAt }] : [],
        )}
      />
      <StatCards stats={stats} />
      <Grid gap="lg">
        <GridCol span={{ base: 12, md: 6 }}>
          <WeeklyChart appliedAt={appliedAt} />
        </GridCol>
        <GridCol span={{ base: 12, md: 6 }}>
          <SourceChart bySource={stats.bySource} />
        </GridCol>
      </Grid>
    </Stack>
  );
}

function EmptyState() {
  return (
    <Card py={48}>
      <Stack align="center" gap="xs">
        <Title order={3}>Nothing to show yet</Title>
        <Text c="dimmed" ta="center" maw={440}>
          Add your first application. Your next actions and stats will appear here as
          you track it.
        </Text>
        <LinkButton href="/applications/new" mt="sm">
          Add application
        </LinkButton>
      </Stack>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <Stack gap="lg">
      <Skeleton height={180} radius="lg" />
      <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} height={96} radius="lg" />
        ))}
      </SimpleGrid>
      <Skeleton height={300} radius="lg" />
    </Stack>
  );
}
