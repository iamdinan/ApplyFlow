"use client";

import { useState, type ReactNode } from "react";
import { Button, Group, Modal, Text, type ButtonProps } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import type { ActionResult } from "@/lib/action-result";

/** "Delete" button with a confirmation dialog. Small and subtle unless `buttonProps` say otherwise. */
export function ConfirmDeleteButton({
  title,
  message,
  successMessage,
  onConfirm,
  onSuccess,
  buttonProps = { size: "compact-xs", variant: "subtle" },
}: {
  title: string;
  message: ReactNode;
  successMessage: string;
  onConfirm: () => Promise<ActionResult>;
  /** Runs after a successful delete, e.g. to leave a page that no longer exists. */
  onSuccess?: () => void;
  buttonProps?: ButtonProps;
}) {
  const [opened, { open, close }] = useDisclosure(false);
  const [deleting, setDeleting] = useState(false);

  async function confirm() {
    setDeleting(true);
    const result = await onConfirm();
    setDeleting(false);
    if (!result.ok) {
      notifications.show({ color: "red", title: "Couldn't delete", message: result.error });
      return;
    }
    close();
    notifications.show({ color: "green", message: successMessage });
    onSuccess?.();
  }

  return (
    <>
      <Button color="red" {...buttonProps} onClick={open}>
        Delete
      </Button>
      <Modal opened={opened} onClose={close} title={title}>
        <Text size="sm">{message}</Text>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={close} disabled={deleting}>
            Cancel
          </Button>
          <Button color="red" onClick={confirm} loading={deleting}>
            Delete
          </Button>
        </Group>
      </Modal>
    </>
  );
}
