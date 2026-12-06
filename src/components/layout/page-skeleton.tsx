import { Skeleton, Stack } from "@mantine/core";

export function PageSkeleton() {
  return (
    <Stack>
      <Skeleton height={16} />
      <Skeleton height={16} width="80%" />
      <Skeleton height={16} width="60%" />
    </Stack>
  );
}
