import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Alert, Box, Divider, Stack, Text, Title } from "@mantine/core";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { Logo } from "@/components/layout/logo";
import { getSession } from "@/lib/session";
import classes from "./sign-in.module.css";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to ApplyFlow with Google to track your job and internship applications.",
  alternates: { canonical: "/sign-in" },
};

const FEATURES = [
  "A board that shows where every application stands",
  "Next actions grouped into overdue, today and this week",
  "Response and interview rates by source",
];

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <div className={classes.page}>
      <BrandPanel />

      <main className={classes.formSide}>
        <Box hiddenFrom="md">
          <Link href="/" className={classes.homeLink} aria-label="ApplyFlow home">
            <Logo size={28} textSize="md" />
          </Link>
        </Box>

        <div className={classes.formWrap}>
          <Stack gap="lg" className={classes.form}>
            <div>
              <Title order={2}>Sign in to ApplyFlow</Title>
              <Text c="dimmed" mt={6}>
                New here? Signing in with Google creates your account.
              </Text>
            </div>

            <Suspense fallback={null}>
              <RedirectIfSignedIn />
              <SignInError searchParams={searchParams} />
            </Suspense>

            <GoogleSignInButton
              withLogo
              fullWidth
              variant="default"
              size="md"
              className={classes.googleButton}
            />

            <Divider />

            <Text size="xs" c="dimmed">
              Your applications are private to your account. We only use your Google name,
              email and photo to sign you in. <Link href="/privacy">Privacy policy</Link>
            </Text>
          </Stack>
        </div>

      </main>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className={classes.brand}>
      <Link href="/" className={classes.homeLink} aria-label="ApplyFlow home">
        <Logo inverted />
      </Link>

      <Stack gap="xl">
        <Title order={1} c="white" fz={{ base: 32, lg: 38 }} lh={1.15} maw={460}>
          Keep every application moving.
        </Title>
        <ul className={classes.features}>
          {FEATURES.map((feature) => (
            <li key={feature} className={classes.feature}>
              <span className={classes.featureIcon} aria-hidden="true">
                <CheckIcon />
              </span>
              <Text c="white" opacity={0.92}>
                {feature}
              </Text>
            </li>
          ))}
        </ul>
      </Stack>

      <BoardPreview />
    </aside>
  );
}

const PREVIEW = [
  { label: "Applied", color: "#93c5fd", cards: ["Frontend Engineer", "Data Analyst"] },
  { label: "Interviewing", color: "#c4b5fd", cards: ["Product Designer"], lifted: 0 },
  { label: "Offer", color: "#86efac", cards: ["Backend Intern"] },
];

/** Decorative only: a tiny version of the board. */
function BoardPreview() {
  return (
    <div className={classes.preview} aria-hidden="true">
      {PREVIEW.map((column) => (
        <div key={column.label} className={classes.previewColumn}>
          <div className={classes.previewLabel}>
            <span className={classes.previewDot} style={{ backgroundColor: column.color }} />
            {column.label}
          </div>
          {column.cards.map((role, i) => (
            <div
              key={role}
              className={classes.previewCard}
              data-lifted={column.lifted === i || undefined}
            >
              <div className={classes.previewRole}>{role}</div>
              <div className={classes.previewLine} style={{ width: i % 2 ? "55%" : "70%" }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

async function RedirectIfSignedIn() {
  const session = await getSession();
  if (session && !session.user.deactivatedAt) {
    redirect("/dashboard");
  }
  return null;
}

async function SignInError({
  searchParams,
}: {
  searchParams: PageProps<"/sign-in">["searchParams"];
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <Alert color="red" title="Couldn't sign you in">
      Sign-in was cancelled or your account is not available. Please try again.
    </Alert>
  );
}
