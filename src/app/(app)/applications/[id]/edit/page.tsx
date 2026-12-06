import { Suspense } from "react";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { ApplicationForm, FormSkeleton } from "@/components/applications/application-form";
import { DeleteApplicationButton } from "@/components/applications/delete-application-button";
import { PageHeader } from "@/components/layout/page-header";
import { Skeleton, Stack } from "@mantine/core";
import { db } from "@/db";
import { application } from "@/db/schema";
import { requireUser } from "@/lib/session";
import { idSchema } from "@/lib/validation";

export default function EditApplicationPage({
  params,
}: PageProps<"/applications/[id]/edit">) {
  return (
    <Suspense fallback={<EditSkeleton />}>
      <EditApplication params={params} />
    </Suspense>
  );
}

async function EditApplication({
  params,
}: {
  params: PageProps<"/applications/[id]/edit">["params"];
}) {
  const user = await requireUser();
  const parsedId = idSchema.safeParse((await params).id);
  if (!parsedId.success) notFound();

  const [row] = await db
    .select()
    .from(application)
    .where(and(eq(application.id, parsedId.data), eq(application.userId, user.id)));
  if (!row) notFound();

  return (
    <>
      <PageHeader
        title="Edit application"
        description={`${row.company} · ${row.role}`}
        actions={
          <DeleteApplicationButton
            applicationId={row.id}
            label={`${row.company} – ${row.role}`}
          />
        }
      />
      <ApplicationForm
        applicationId={row.id}
        initial={{
          company: row.company,
          role: row.role,
          status: row.status,
          source: row.source,
          jobUrl: row.jobUrl,
          appliedAt: row.appliedAt,
          resumeVersion: row.resumeVersion,
          nextActionAt: row.nextActionAt,
          nextActionNote: row.nextActionNote,
          notes: row.notes,
        }}
      />
    </>
  );
}

function EditSkeleton() {
  return (
    <Stack gap="lg">
      <Stack gap={8}>
        <Skeleton height={30} width="35%" />
        <Skeleton height={14} width="25%" />
      </Stack>
      <FormSkeleton />
    </Stack>
  );
}
