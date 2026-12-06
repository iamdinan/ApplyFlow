import { Card, Group, Stack, Text, Title } from "@mantine/core";
import { LinkButton } from "@/components/layout/link-button";

// Shown inside the app shell when a page calls notFound(), e.g. an
// application that doesn't exist or belongs to someone else.
export default function AppNotFound() {
  return (
    <Card py={48}>
      <Stack align="center" gap="xs">
        <Title order={3}>Not found</Title>
        <Text c="dimmed" ta="center" maw={420}>
          This page doesn&apos;t exist, or the application was deleted.
        </Text>
        <Group mt="sm">
          <LinkButton href="/board">Go to board</LinkButton>
          <LinkButton href="/dashboard" variant="default">
            Dashboard
          </LinkButton>
        </Group>
      </Stack>
    </Card>
  );
}
