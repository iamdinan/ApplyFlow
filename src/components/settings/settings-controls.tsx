"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Group,
  Modal,
  SegmentedControl,
  Skeleton,
  Stack,
  Text,
  TextInput,
  useMantineColorScheme,
  type MantineColorScheme,
} from "@mantine/core";
import { useDisclosure, useMounted } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { deleteAccount } from "@/actions/account";
import { useSignOut } from "@/components/auth/use-sign-out";
import { DELETE_ACCOUNT_CONFIRMATION } from "@/lib/validation";

const SCHEMES: { value: MantineColorScheme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "auto", label: "System" },
];

function isScheme(value: string): value is MantineColorScheme {
  return SCHEMES.some((s) => s.value === value);
}

/** Light / dark / follow the system. The choice is stored in the browser. */
export function AppearanceControl() {
  const mounted = useMounted();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  // The saved choice lives in localStorage, unknown to the server render.
  if (!mounted) return <Skeleton height={36} width={240} />;
  return (
    <SegmentedControl
      aria-label="Color scheme"
      data={SCHEMES}
      value={colorScheme}
      onChange={(value) => {
        if (isScheme(value)) setColorScheme(value);
      }}
    />
  );
}

export function SignOutButton() {
  const { signOut, signingOut } = useSignOut();
  return (
    <Button variant="default" onClick={signOut} loading={signingOut}>
      Sign out
    </Button>
  );
}

export function DeleteAccountButton() {
  const router = useRouter();
  const [opened, { open, close }] = useDisclosure(false);
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const confirmed = confirm === DELETE_ACCOUNT_CONFIRMATION;

  function handleClose() {
    if (deleting) return;
    setConfirm("");
    close();
  }

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteAccount({ confirm });
    if (!result.ok) {
      setDeleting(false);
      notifications.show({ color: "red", title: "Couldn't delete account", message: result.error });
      return;
    }
    // The session cookie is cleared; refresh drops cached app pages.
    router.push("/");
    router.refresh();
  }

  return (
    <>
      <Button color="red" variant="light" onClick={open}>
        Delete account
      </Button>
      <Modal opened={opened} onClose={handleClose} title="Delete your account?">
        <Stack gap="sm">
          <Text size="sm">
            You&apos;ll be signed out everywhere and won&apos;t be able to sign in again with
            this Google account. Your applications will no longer be shown or accessible.
          </Text>
          <Text size="sm" c="dimmed">
            Your data is kept in the database but hidden. There is no way to restore the
            account from the app.
          </Text>
          <TextInput
            label={`Type ${DELETE_ACCOUNT_CONFIRMATION} to confirm`}
            value={confirm}
            onChange={(e) => setConfirm(e.currentTarget.value)}
            autoComplete="off"
            data-autofocus
          />
          <Group justify="flex-end" mt="xs">
            <Button variant="default" onClick={handleClose} disabled={deleting}>
              Cancel
            </Button>
            <Button color="red" onClick={handleDelete} disabled={!confirmed} loading={deleting}>
              Delete account
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
