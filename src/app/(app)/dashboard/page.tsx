import { Suspense } from "react";
import { and, asc, count, eq, isNotNull, lte, notInArray } from "drizzle-orm";
import { Card, Skeleton, Stack, Text, Title } from "@mantine/core";
import { TodayView } from "@/components/dashboard/today-view";
import { LinkButton } from "@/components/layout/link-button";
import { PageHeader } from "@/components/layout/page-header";
import { db } from "@/db";
import { application } from "@/db/schema";
import { requireUser } from "@/lib/session";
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

  const [[{ total }], nextActions] = await Promise.all([
    db.select({ total: count() }).from(application).where(eq(application.userId, user.id)),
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

  if (total === 0) return <EmptyState />;

  return (
    <Stack gap="lg">
      <TodayView
        items={nextActions.flatMap((a) =>
          a.nextActionAt ? [{ ...a, nextActionAt: a.nextActionAt }] : [],
        )}
      />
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
      <Skeleton height={96} radius="lg" />
    </Stack>
  );
}
