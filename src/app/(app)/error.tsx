"use client";

import { useEffect } from "react";
import { Button, Card, Stack, Text, Title } from "@mantine/core";

// Unexpected failures while loading an (app) page, e.g. the database is
// unreachable. Server errors arrive with a generic message and a digest.
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <Card py={48}>
      <Stack align="center" gap="xs">
        <Title order={3}>Something went wrong</Title>
        <Text c="dimmed" ta="center" maw={420}>
          This page couldn&apos;t be loaded. Check your connection and try again.
        </Text>
        {digest && (
          <Text size="xs" c="dimmed">
            Reference: {digest}
          </Text>
        )}
        <Button mt="sm" onClick={() => retry()}>
          Try again
        </Button>
      </Stack>
    </Card>
  );
}
