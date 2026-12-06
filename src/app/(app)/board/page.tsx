import { Suspense } from "react";
import { LinkButton } from "@/components/layout/link-button";
import { desc, eq } from "drizzle-orm";
import { Card, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import { Board } from "@/components/board/board";
import { PageHeader } from "@/components/layout/page-header";
import { db } from "@/db";
import { application } from "@/db/schema";
import { requireUser } from "@/lib/session";

export default function BoardPage() {
  return (
    <>
      <PageHeader
        title="Board"
        description="Drag a card to another column to change its status."
        actions={
          <LinkButton href="/applications/new">
            Add application
          </LinkButton>
        }
      />
      <Suspense fallback={<BoardSkeleton />}>
        <BoardContent />
      </Suspense>
    </>
  );
}

async function BoardContent() {
  const user = await requireUser();
  const rows = await db
    .select({
      id: application.id,
      company: application.company,
      role: application.role,
      status: application.status,
      source: application.source,
      appliedAt: application.appliedAt,
      nextActionAt: application.nextActionAt,
      nextActionNote: application.nextActionNote,
      updatedAt: application.updatedAt,
    })
    .from(application)
    .where(eq(application.userId, user.id))
    .orderBy(desc(application.updatedAt));

  if (rows.length === 0) return <EmptyState />;
  return <Board cards={rows} />;
}

function EmptyState() {
  return (
    <Card py={48}>
      <Stack align="center" gap="xs">
        <Title order={3}>No applications yet</Title>
        <Text c="dimmed" ta="center" maw={420}>
          Add the first job or internship you&apos;re interested in. You can
          track its status, next steps and notes from here.
        </Text>
        <LinkButton href="/applications/new" mt="sm">
          Add application
        </LinkButton>
      </Stack>
    </Card>
  );
}

function BoardSkeleton() {
  return (
    <Group align="flex-start" gap="md" wrap="nowrap" style={{ overflow: "hidden" }}>
      {Array.from({ length: 5 }, (_, i) => (
        <Stack key={i} gap="xs" w={272} style={{ flexShrink: 0 }}>
          <Skeleton height={20} width="50%" />
          <Skeleton height={88} />
          <Skeleton height={88} />
        </Stack>
      ))}
    </Group>
  );
}
