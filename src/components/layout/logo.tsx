import { Group, Text, type MantineSize } from "@mantine/core";

/** App mark: three stacked cards with a check, on the brand colour. */
export function LogoMark({ size = 32, inverted = false }: { size?: number; inverted?: boolean }) {
  const bg = inverted ? "#ffffff" : "var(--mantine-color-brand-6)";
  const fg = inverted ? "var(--mantine-color-brand-6)" : "#ffffff";
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <rect width="32" height="32" rx="8" fill={bg} />
      <rect x="7" y="7" width="8" height="18" rx="2" fill={fg} opacity="0.45" />
      <rect x="17" y="7" width="8" height="11" rx="2" fill={fg} />
      <path d="M18.8 22.6l1.9 1.9 3.6-3.8" fill="none" stroke={fg} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({
  size = 32,
  textSize = "lg",
  inverted = false,
}: {
  size?: number;
  textSize?: MantineSize;
  inverted?: boolean;
}) {
  return (
    <Group gap={10} wrap="nowrap">
      <LogoMark size={size} inverted={inverted} />
      <Text fw={700} size={textSize} c={inverted ? "white" : "bright"} lh={1}>
        Job Tracker
      </Text>
    </Group>
  );
}
