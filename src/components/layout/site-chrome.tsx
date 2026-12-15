import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Container, Group, Text } from "@mantine/core";
import { ColorSchemeToggle } from "@/components/layout/color-scheme-toggle";
import { Logo } from "@/components/layout/logo";
import { LinkButton } from "@/components/ui/link-button";
import { getSession } from "@/lib/session";
import classes from "./site-chrome.module.css";

/** Header of the public pages. `children` are optional in-page section links. */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className={classes.header}>
      <Container size="lg" className={classes.headerInner}>
        <Link href="/" className={classes.plainLink} aria-label="ApplyFlow home">
          <Logo size={28} textSize="md" />
        </Link>
        {children && (
          <nav className={classes.nav} aria-label="Page sections">
            {children}
          </nav>
        )}
        <Group gap="sm" wrap="nowrap">
          <ColorSchemeToggle />
          <Suspense fallback={<SignInLink />}>
            <HeaderAction />
          </Suspense>
        </Group>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className={classes.footer}>
      <Container size="lg" className={classes.footerInner}>
        <Logo size={22} textSize="sm" />
        <Link href="/privacy" className={classes.footerLink}>
          Privacy policy
        </Link>
        <Text size="xs" c="dimmed">
          Enchanted by Dinan🪄
        </Text>
      </Container>
    </footer>
  );
}

function SignInLink() {
  return (
    <LinkButton href="/sign-in" variant="default">
      Sign in
    </LinkButton>
  );
}

/** Sign in for visitors; a way back into the app for signed-in users. */
async function HeaderAction() {
  const session = await getSession();
  if (session && !session.user.deactivatedAt) {
    return <LinkButton href="/dashboard">Open dashboard</LinkButton>;
  }
  return <SignInLink />;
}
