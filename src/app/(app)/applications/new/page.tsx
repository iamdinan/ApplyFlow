import { Suspense } from "react";
import { ApplicationForm, FormSkeleton } from "@/components/applications/application-form";
import { PageHeader } from "@/components/layout/page-header";
import { requireUser } from "@/lib/session";

export default function NewApplicationPage() {
  return (
    <>
      <PageHeader title="Add application" />
      <Suspense fallback={<FormSkeleton />}>
        <NewApplication />
      </Suspense>
    </>
  );
}

async function NewApplication() {
  await requireUser();
  return <ApplicationForm />;
}
