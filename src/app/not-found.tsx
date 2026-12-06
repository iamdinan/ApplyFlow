import { Center, Paper, Stack, Text, Title } from "@mantine/core";
import { LinkButton } from "@/components/layout/link-button";

// Unmatched URLs anywhere in the app.
export default function NotFound() {
  return (
    <Center mih="100vh" p="md" bg="var(--app-bg-subtle)">
      <Paper withBorder shadow="sm" p="xl" w="100%" maw={420}>
        <Stack align="center" gap="xs">
          <Title order={2}>Page not found</Title>
          <Text c="dimmed" ta="center">
            The page you&apos;re looking for doesn&apos;t exist.
          </Text>
          <LinkButton href="/" mt="sm">
            Go home
          </LinkButton>
        </Stack>
      </Paper>
    </Center>
  );
}
