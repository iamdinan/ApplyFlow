"use client";

import { BarChart } from "@mantine/charts";
import { Card, Table, Text, Title } from "@mantine/core";
import { SOURCE_LABELS } from "@/lib/constants";
import { formatRate, type SourceStats } from "@/lib/stats";

const BAR_COLOR = "var(--mantine-primary-color-filled)";

/** Applications per source (chart) with response rate per source (table). */
export function SourceChart({ bySource }: { bySource: SourceStats[] }) {
  const data = bySource.map((s) => ({ source: SOURCE_LABELS[s.source], applications: s.total }));
  const hasData = bySource.some((s) => s.total > 0);

  return (
    <Card>
      <Title order={4}>By source</Title>
      <Text size="xs" c="dimmed" mb="md">
        Applications per source
      </Text>
      {hasData ? (
        <BarChart
          h={200}
          data={data}
          dataKey="source"
          series={[{ name: "applications", label: "Applications", color: BAR_COLOR }]}
          maxBarWidth={36}
          barProps={{ radius: [4, 4, 0, 0] }}
          gridAxis="y"
          tickLine="none"
          yAxisProps={{ allowDecimals: false, width: 28 }}
          tooltipAnimationDuration={0}
        />
      ) : (
        <Text size="sm" c="dimmed">
          No applied applications yet.
        </Text>
      )}
      <Table.ScrollContainer minWidth={380} mt="md">
        <Table verticalSpacing={6} fz="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Source</Table.Th>
              <Table.Th ta="right">Applications</Table.Th>
              <Table.Th ta="right">Responses</Table.Th>
              <Table.Th ta="right">Response rate</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {bySource.map((s) => (
              <Table.Tr key={s.source}>
                <Table.Td>{SOURCE_LABELS[s.source]}</Table.Td>
                <Table.Td ta="right">{s.total}</Table.Td>
                <Table.Td ta="right">{s.responses}</Table.Td>
                <Table.Td ta="right">{formatRate(s.responseRate)}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>
    </Card>
  );
}
