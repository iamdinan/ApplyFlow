import { Paper, SimpleGrid, Text } from "@mantine/core";
import { formatRate, type Stats } from "@/lib/stats";

export function StatCards({ stats }: { stats: Stats }) {
  const tiles = [
    { label: "Total applications", value: String(stats.total), hint: "applied so far" },
    { label: "Active", value: String(stats.active), hint: "applied, assessment or interviewing" },
    { label: "Response rate", value: formatRate(stats.responseRate), hint: "heard back at all" },
    { label: "Interview rate", value: formatRate(stats.interviewRate), hint: "reached interviews" },
    { label: "Offers", value: String(stats.offers), hint: "ever received" },
  ];

  return (
    <SimpleGrid cols={{ base: 2, sm: 3, lg: 5 }} spacing="md">
      {tiles.map((tile) => (
        <Paper key={tile.label} withBorder p="md" shadow="xs">
          <Text size="xs" c="dimmed" fw={500}>
            {tile.label}
          </Text>
          <Text fz={28} fw={650} lh={1.2} mt={4}>
            {tile.value}
          </Text>
          <Text size="xs" c="dimmed" mt={2}>
            {tile.hint}
          </Text>
        </Paper>
      ))}
    </SimpleGrid>
  );
}
