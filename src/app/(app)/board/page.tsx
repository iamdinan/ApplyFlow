import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { BoardViews } from "@/components/board/board-views";
import { BoardViewsSkeleton } from "@/components/board/board-views-skeleton";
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
        description="Every application, grouped by status."
        actions={
          <LinkButton href="/applications/new">
            Add application
          </LinkButton>
        }
      />
      <Suspense fallback={<BoardViewsSkeleton />}>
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
  return <BoardViews cards={rows} />;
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
