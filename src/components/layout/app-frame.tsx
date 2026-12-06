"use client";

import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppShell, Burger, Group, NavLink } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { ColorSchemeToggle } from "./color-scheme-toggle";
import { Logo } from "./logo";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/board", label: "Board" },
  { href: "/settings", label: "Settings" },
] as const;

export function AppFrame({
  userMenu,
  children,
}: {
  userMenu: ReactNode;
  children: ReactNode;
}) {
  const [opened, { toggle, close }] = useDisclosure();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 220, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group gap="sm">
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
              aria-label="Toggle navigation"
            />
            <Link
              href="/dashboard"
              aria-label="Job Tracker dashboard"
              style={{ color: "inherit", textDecoration: "none" }}
            >
              <Logo size={28} textSize="md" />
            </Link>
          </Group>
          <Group gap="sm">
            <ColorSchemeToggle />
            {userMenu}
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        {/* usePathname suspends under dynamic routes (cacheComponents), so
            the active-state links render behind a boundary. */}
        <Suspense fallback={<NavLinks pathname={null} onNavigate={close} />}>
          <ActiveNavLinks onNavigate={close} />
        </Suspense>
      </AppShell.Navbar>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}

function ActiveNavLinks({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} onNavigate={onNavigate} />;
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string | null;
  onNavigate: () => void;
}) {
  return NAV_ITEMS.map((item) => (
    <NavLink
      key={item.href}
      component={Link}
      href={item.href}
      label={item.label}
      active={pathname?.startsWith(item.href) ?? false}
      onClick={onNavigate}
    />
  ));
}
