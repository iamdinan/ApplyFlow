import type { BarChartProps } from "@mantine/charts";

/** Bar colour for the dashboard charts: the theme's primary colour. */
export const BAR_COLOR = "var(--mantine-primary-color-filled)";

/** Look shared by the dashboard's bar charts. */
export const barChartStyle = {
  h: 200,
  barProps: { radius: [4, 4, 0, 0] },
  gridAxis: "y",
  tickLine: "none",
  yAxisProps: { allowDecimals: false, width: 28 },
  tooltipAnimationDuration: 0,
} satisfies Partial<BarChartProps>;
