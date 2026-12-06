"use client";

import dayjs from "dayjs";
import { BarChart } from "@mantine/charts";
import { Card, Skeleton, Text, Title } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { weeklyApplied } from "@/lib/stats";

const BAR_COLOR = "var(--mantine-primary-color-filled)";
const WEEKS = 12;

/** Applications per week by applied date. Weeks are local, so it renders after mount. */
export function WeeklyChart({ appliedAt }: { appliedAt: Date[] }) {
  const mounted = useMounted();

  return (
    <Card>
      <Title order={4}>Applications per week</Title>
      <Text size="xs" c="dimmed" mb="md">
        Last {WEEKS} weeks, by applied date
      </Text>
      {!mounted ? (
        <Skeleton height={200} />
      ) : appliedAt.length === 0 ? (
        <Text size="sm" c="dimmed">
          No applied dates yet. Set an applied date (or move a card to Applied) to see
          your weekly pace.
        </Text>
      ) : (
        <BarChart
          h={200}
          data={weeklyApplied(appliedAt, new Date(), WEEKS).map((w) => ({
            week: dayjs(w.weekStart).format("D MMM"),
            applications: w.count,
          }))}
          dataKey="week"
          series={[{ name: "applications", label: "Applications", color: BAR_COLOR }]}
          maxBarWidth={28}
          barProps={{ radius: [4, 4, 0, 0] }}
          gridAxis="y"
          tickLine="none"
          yAxisProps={{ allowDecimals: false, width: 28 }}
          tooltipAnimationDuration={0}
        />
      )}
    </Card>
  );
}
