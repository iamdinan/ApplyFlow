"use client";

import { ActionIcon, Box, useComputedColorScheme, useMantineColorScheme } from "@mantine/core";

/**
 * Switches between light and dark. Both icons are rendered and CSS hides the
 * wrong one, so the server render (which can't know the scheme) matches.
 */
export function ColorSchemeToggle() {
  const { setColorScheme } = useMantineColorScheme();
  const computed = useComputedColorScheme("light", { getInitialValueInEffect: true });

  return (
    <ActionIcon
      variant="default"
      size="lg"
      radius="md"
      aria-label="Toggle dark mode"
      onClick={() => setColorScheme(computed === "light" ? "dark" : "light")}
    >
      {/* No display prop here: it would be an inline style and override the
          classes that hide the icon for the other scheme. */}
      <Box component="span" darkHidden>
        <MoonIcon />
      </Box>
      <Box component="span" lightHidden>
        <SunIcon />
      </Box>
    </ActionIcon>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block" }}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block" }}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}
