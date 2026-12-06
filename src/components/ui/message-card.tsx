import type { ReactNode } from "react";
import { Card, Group, Stack, Text, Title } from "@mantine/core";

/** Centred card for empty, error and not-found states. `children` are the actions. */
export function MessageCard({
  title,
  message,
  children,
}: {
  title: string;
  message: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Card py={48}>
      <Stack align="center" gap="xs">
        <Title order={3}>{title}</Title>
        <Text c="dimmed" ta="center" maw={440}>
          {message}
        </Text>
        {children && <Group mt="sm">{children}</Group>}
      </Stack>
    </Card>
  );
}
