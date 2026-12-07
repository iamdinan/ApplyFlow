import { Skeleton, Stack } from "@mantine/core";

/** Placeholder for `/board` until the data and the view choice are known. Shaped like the default list view. */
export function BoardViewsSkeleton() {
  return (
    <>
      <Skeleton height={36} width={150} mb="md" />
      <Stack gap="sm">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} height={52} />
        ))}
      </Stack>
    </>
  );
}
