"use client";

import { useRouter } from "next/navigation";
import { deleteApplication } from "@/actions/applications";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";

export function DeleteApplicationButton({
  applicationId,
  label,
}: {
  applicationId: string;
  label: string;
}) {
  const router = useRouter();
  return (
    <ConfirmDeleteButton
      title="Delete application?"
      message={
        <>
          This permanently deletes <strong>{label}</strong> along with its status history,
          interviews and contacts. This can&apos;t be undone.
        </>
      }
      successMessage="Application deleted"
      onConfirm={() => deleteApplication(applicationId)}
      onSuccess={() => router.push("/board")}
      buttonProps={{ variant: "light" }}
    />
  );
}
