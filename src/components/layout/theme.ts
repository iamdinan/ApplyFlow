import {
  AppShell,
  Badge,
  Button,
  Card,
  InputWrapper,
  Menu,
  Modal,
  NavLink,
  Notification,
  Paper,
  Title,
  createTheme,
  type MantineColorsTuple,
} from "@mantine/core";

// Indigo/violet brand colour, light → dark.
const brand: MantineColorsTuple = [
  "#eef0ff",
  "#dfe2ff",
  "#bec3ff",
  "#9aa1fd",
  "#7c82f8",
  "#6366f1",
  "#5450e4",
  "#4640c9",
  "#3a35a3",
  "#2f2c80",
];

// Cool slate neutrals for light mode.
const gray: MantineColorsTuple = [
  "#f8fafc",
  "#f1f5f9",
  "#e2e8f0",
  "#cbd5e1",
  "#94a3b8",
  "#64748b",
  "#475569",
  "#334155",
  "#1e293b",
  "#0f172a",
];

// Neutral zinc surfaces for dark mode (Mantine uses dark[7] as the body).
const dark: MantineColorsTuple = [
  "#e4e4e7",
  "#c4c4cc",
  "#a1a1aa",
  "#71717a",
  "#52525b",
  "#3f3f46",
  "#2e2e33",
  "#1f1f23",
  "#18181b",
  "#111113",
];

const fontStack =
  "var(--font-inter), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

export const theme = createTheme({
  primaryColor: "brand",
  primaryShade: { light: 6, dark: 5 },
  colors: { brand, gray, dark },
  fontFamily: fontStack,
  defaultRadius: "md",
  cursorType: "pointer",
  headings: {
    fontFamily: fontStack,
    fontWeight: "650",
    sizes: {
      h1: { fontSize: "2.25rem", lineHeight: "1.2" },
      h2: { fontSize: "1.625rem", lineHeight: "1.25" },
      h3: { fontSize: "1.25rem", lineHeight: "1.3" },
    },
  },
  shadows: {
    xs: "0 1px 2px rgba(16, 24, 40, 0.05)",
    sm: "0 1px 3px rgba(16, 24, 40, 0.08), 0 1px 2px rgba(16, 24, 40, 0.04)",
    md: "0 4px 8px -2px rgba(16, 24, 40, 0.08), 0 2px 4px -2px rgba(16, 24, 40, 0.04)",
    lg: "0 12px 16px -4px rgba(16, 24, 40, 0.08), 0 4px 6px -2px rgba(16, 24, 40, 0.03)",
    xl: "0 20px 24px -4px rgba(16, 24, 40, 0.08), 0 8px 8px -4px rgba(16, 24, 40, 0.03)",
  },
  components: {
    AppShell: AppShell.extend({
      styles: { main: { backgroundColor: "var(--app-bg-subtle)" } },
    }),
    Badge: Badge.extend({ defaultProps: { variant: "light", radius: "sm" } }),
    Button: Button.extend({ styles: { root: { fontWeight: 550 } } }),
    Card: Card.extend({
      defaultProps: { withBorder: true, radius: "lg", shadow: "xs", padding: "lg" },
    }),
    InputWrapper: InputWrapper.extend({
      styles: { label: { fontWeight: 500, marginBottom: 4 } },
    }),
    Menu: Menu.extend({ defaultProps: { shadow: "md", radius: "md" } }),
    Modal: Modal.extend({ defaultProps: { radius: "lg", centered: true } }),
    NavLink: NavLink.extend({
      defaultProps: { variant: "light" },
      styles: {
        root: { borderRadius: "var(--mantine-radius-md)" },
        label: { fontWeight: 500 },
      },
    }),
    Notification: Notification.extend({ defaultProps: { radius: "md" } }),
    Paper: Paper.extend({ defaultProps: { radius: "lg" } }),
    Title: Title.extend({ styles: { root: { letterSpacing: "-0.02em" } } }),
  },
});
