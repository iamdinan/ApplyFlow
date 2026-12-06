import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { Group, Skeleton, Stack } from "@mantine/core";
import { Board } from "@/components/board/board";
import { LinkButton } from "@/components/ui/link-button";
import { MessageCard } from "@/components/ui/message-card";
import { PageHeader } from "@/components/ui/page-header";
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
    <MessageCard
      title="No applications yet"
      message="Add the first job or internship you're interested in. You can track its status, next steps and notes from here."
    >
      <LinkButton href="/applications/new">Add application</LinkButton>
    </MessageCard>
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
