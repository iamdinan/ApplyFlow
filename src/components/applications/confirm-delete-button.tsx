"use client";

import { useState, type ReactNode } from "react";
import { Button, Group, Modal, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import type { ActionResult } from "@/lib/action-result";

/** Small "Delete" button with a confirmation dialog. */
export function ConfirmDeleteButton({
  title,
  message,
  successMessage,
  onConfirm,
}: {
  title: string;
  message: ReactNode;
  successMessage: string;
  onConfirm: () => Promise<ActionResult>;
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
  }

  return (
    <>
      <Button size="compact-xs" variant="subtle" color="red" onClick={open}>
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
