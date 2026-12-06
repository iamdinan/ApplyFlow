import { Suspense } from "react";
import { Avatar, Card, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import { PageHeader } from "@/components/layout/page-header";
import {
  AppearanceControl,
  DeleteAccountButton,
  SignOutButton,
} from "@/components/settings/settings-controls";
import { requireUser } from "@/lib/session";

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </>
  );
}

async function SettingsContent() {
  const user = await requireUser();
  return (
    <Stack gap="lg" maw={720}>
      <Profile name={user.name} email={user.email} image={user.image} />

      <Card>
        <Title order={4}>Appearance</Title>
        <Text size="sm" c="dimmed" mb="md">
          Saved in this browser.
        </Text>
        <AppearanceControl />
      </Card>

      <Card style={{ borderColor: "var(--mantine-color-red-outline)" }}>
        <Title order={4}>Delete account</Title>
        <Text size="sm" c="dimmed" mb="md">
          Deactivates your account and signs you out. Your applications stop being shown and you
          can&apos;t sign in again.
        </Text>
        <Group>
          <DeleteAccountButton />
        </Group>
      </Card>
    </Stack>
  );
}

function Profile({
  name,
  email,
  image,
}: {
  name: string;
  email: string;
  image: string | null | undefined;
}) {
  return (
    <Card>
      <Title order={4} mb="md">
        Profile
      </Title>
      <Group justify="space-between" wrap="wrap" gap="md">
        <Group gap="md" wrap="nowrap" style={{ minWidth: 0 }}>
          <Avatar src={image} alt={name} radius="xl" size={56}>
            {name.charAt(0).toUpperCase()}
          </Avatar>
          <div style={{ minWidth: 0 }}>
            <Text fw={600} truncate>
              {name}
            </Text>
            <Text size="sm" c="dimmed" truncate>
              {email}
            </Text>
            <Text size="xs" c="dimmed" mt={2}>
              From your Google account
            </Text>
          </div>
        </Group>
        <SignOutButton />
      </Group>
    </Card>
  );
}

function SettingsSkeleton() {
  return (
    <Stack gap="lg" maw={720}>
      <Card>
        <Skeleton height={20} width={80} mb="md" />
        <Group gap="md">
          <Skeleton circle height={56} />
          <Stack gap={6}>
            <Skeleton height={14} width={160} />
            <Skeleton height={12} width={220} />
          </Stack>
        </Group>
      </Card>
      <Skeleton height={120} radius="lg" />
      <Skeleton height={140} radius="lg" />
    </Stack>
  );
}
