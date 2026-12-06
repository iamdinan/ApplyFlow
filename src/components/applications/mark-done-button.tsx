"use client";

import { useState } from "react";
import { Button, type ButtonProps } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { completeNextAction } from "@/actions/applications";

/** Clears an application's next action (date + note). */
export function MarkDoneButton({
  applicationId,
  label = "Mark done",
  ...props
}: ButtonProps & { applicationId: string; label?: string }) {
  const [saving, setSaving] = useState(false);

  async function markDone() {
    setSaving(true);
    const result = await completeNextAction(applicationId);
    setSaving(false);
    if (!result.ok) {
      notifications.show({ color: "red", title: "Couldn't update", message: result.error });
      return;
    }
    notifications.show({ color: "green", message: "Next action done" });
  }

  return (
    <Button size="xs" {...props} onClick={markDone} loading={saving}>
      {label}
    </Button>
  );
}
