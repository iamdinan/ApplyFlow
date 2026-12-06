"use client";

import { useEffect } from "react";
import { Button, Text } from "@mantine/core";
import { MessageCard } from "@/components/ui/message-card";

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
    <MessageCard
      title="Something went wrong"
      message={
        <>
          This page couldn&apos;t be loaded. Check your connection and try again.
          {digest && (
            <Text component="span" display="block" size="xs" mt={4}>
              Reference: {digest}
            </Text>
          )}
        </>
      }
    >
      <Button onClick={() => retry()}>Try again</Button>
    </MessageCard>
  );
}
