import { Suspense } from "react";
import { Text, Title } from "@mantine/core";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { requireUser } from "@/lib/session";

export default function DashboardPage() {
  return (
    <>
      <Title order={2} mb="md">
        Dashboard
      </Title>
      <Suspense fallback={<PageSkeleton />}>
        <DashboardContent />
      </Suspense>
    </>
  );
}

// Placeholder until M6 (Today view + stats).
async function DashboardContent() {
  const user = await requireUser();
  return (
    <Text c="dimmed">
      Welcome, {user.name}. Your next actions and stats will appear here.
    </Text>
  );
}
