"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Group, Modal, Text } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { deleteApplication } from "@/actions/applications";

export function DeleteApplicationButton({
  applicationId,
  label,
}: {
  applicationId: string;
  label: string;
}) {
  const router = useRouter();
  const [opened, { open, close }] = useDisclosure(false);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    setDeleting(true);
    const result = await deleteApplication(applicationId);
    if (!result.ok) {
      setDeleting(false);
      notifications.show({ color: "red", title: "Couldn't delete", message: result.error });
      return;
    }
    close();
    notifications.show({ color: "green", message: "Application deleted" });
    router.push("/board");
  }

  return (
    <>
      <Button color="red" variant="light" onClick={open}>
        Delete
      </Button>
      <Modal opened={opened} onClose={close} title="Delete application?">
        <Text size="sm">
          This permanently deletes <strong>{label}</strong> along with its status
          history, interviews and contacts. This can&apos;t be undone.
        </Text>
        <Group justify="flex-end" mt="lg">
          <Button variant="default" onClick={close} disabled={deleting}>
            Cancel
          </Button>
          <Button color="red" onClick={confirmDelete} loading={deleting}>
            Delete
          </Button>
        </Group>
      </Modal>
    </>
  );
}
