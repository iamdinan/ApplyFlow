import { Suspense } from "react";
import { ApplicationForm } from "@/components/applications/application-form";
import { PageHeader } from "@/components/layout/page-header";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { requireUser } from "@/lib/session";

export default function NewApplicationPage() {
  return (
    <>
      <PageHeader title="Add application" />
      <Suspense fallback={<PageSkeleton />}>
        <NewApplication />
      </Suspense>
    </>
  );
}

async function NewApplication() {
  await requireUser();
  return <ApplicationForm />;
}
