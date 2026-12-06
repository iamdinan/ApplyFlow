import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Box, Card, Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { ColorSchemeToggle } from "@/components/layout/color-scheme-toggle";
import { LinkButton } from "@/components/layout/link-button";
import { Logo } from "@/components/layout/logo";
import { getSession } from "@/lib/session";
import classes from "./landing.module.css";

export default function LandingPage() {
  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <Container size="lg" className={classes.headerInner}>
          <Link href="/" className={classes.plainLink} aria-label="Job Tracker home">
            <Logo size={30} textSize="md" />
          </Link>
          <Group gap="sm">
            <ColorSchemeToggle />
            <Suspense fallback={<LinkButton href="/sign-in" variant="default">Sign in</LinkButton>}>
              <HeaderAction />
            </Suspense>
          </Group>
        </Container>
      </header>

      <main>
        <section className={classes.hero}>
          <Container size="lg">
            <Stack align="center" gap="lg" ta="center">
              <span className={classes.eyebrow}>
                For job and internship applications
              </span>
              <Title order={1} className={classes.headline}>
                Know where every application stands, and{" "}
                <span className={classes.accent}>what to do next.</span>
              </Title>
              <Text size="lg" c="dimmed" maw={600}>
                A simple board for your job search. Track each application from wishlist
                to offer, never miss a follow-up, and see which sources actually reply.
              </Text>
              <Stack gap={8} align="center">
                <GoogleSignInButton withLogo variant="default" size="md" className={classes.googleButton} px="xl" />
                <Text size="xs" c="dimmed">
                  Your applications are private to your account.
                </Text>
              </Stack>
            </Stack>

            <BoardMock />
          </Container>
        </section>

        <section className={classes.features} aria-labelledby="features-title">
          <Container size="lg">
            <Stack gap={6} align="center" ta="center" mb={40}>
              <Title order={2} id="features-title">
                Everything your job search needs, nothing it doesn&apos;t
              </Title>
              <Text c="dimmed" maw={560}>
                Three views that cover the whole process, from the first application to the
                last interview.
              </Text>
            </Stack>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
              <Feature icon={<BoardIcon />} title="Board">
                Drag applications between Wishlist, Applied, Interviewing, Offer and more.
                Every move is logged on the timeline.
              </Feature>
              <Feature icon={<CalendarIcon />} title="Today">
                Next actions grouped into overdue, today and the next 7 days, each one
                done with a click.
              </Feature>
              <Feature icon={<ChartIcon />} title="Stats">
                Response and interview rates, applications per week, and which sources
                bring replies.
              </Feature>
            </SimpleGrid>

            <Box className={classes.cta} mt={72}>
              <Title order={2} c="white">
                Ready to get organised?
              </Title>
              <Text mt="xs" mb="lg" opacity={0.85}>
                Sign in with Google and add your first application in under a minute.
              </Text>
              <GoogleSignInButton withLogo variant="white" color="dark" size="md" className={classes.googleButton} px="xl" />
            </Box>
          </Container>
        </section>
      </main>

      <footer className={classes.footer}>
        <Container size="lg">
          <Group justify="space-between" gap="sm">
            <Logo size={22} textSize="sm" />
            <Text size="xs" c="dimmed">
              A personal tracker for job and internship applications.
            </Text>
          </Group>
        </Container>
      </footer>
    </div>
  );
}

async function HeaderAction() {
  const session = await getSession();
  if (session && !session.user.deactivatedAt) {
    return <LinkButton href="/dashboard">Open dashboard</LinkButton>;
  }
  return (
    <LinkButton href="/sign-in" variant="default">
      Sign in
    </LinkButton>
  );
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <Card className={classes.featureCard}>
      <div className={classes.featureIcon} aria-hidden="true">
        {icon}
      </div>
      <Title order={3} fz="lg" mt="md">
        {title}
      </Title>
      <Text size="sm" c="dimmed" mt={6}>
        {children}
      </Text>
    </Card>
  );
}

const MOCK_COLUMNS = [
  {
    label: "Applied",
    color: "var(--mantine-color-blue-6)",
    cards: [
      { role: "Frontend Engineer", source: "LinkedIn", meta: "Applied 3 days ago" },
      { role: "Data Analyst", source: "Careers page", meta: "Applied 6 days ago" },
    ],
  },
  {
    label: "Assessment",
    color: "var(--mantine-color-cyan-6)",
    cards: [{ role: "Software Intern", source: "Campus", meta: "Next: tomorrow" }],
  },
  {
    label: "Interviewing",
    color: "var(--mantine-color-brand-6)",
    cards: [
      { role: "Product Designer", source: "Referral", meta: "Next: Fri · overdue", overdue: true, lifted: true },
      { role: "Backend Engineer", source: "LinkedIn", meta: "Round 2 booked" },
    ],
  },
  {
    label: "Offer",
    color: "var(--mantine-color-green-6)",
    cards: [{ role: "Mobile Developer", source: "Referral", meta: "Reply by Monday" }],
  },
];

/** Decorative only: what the board looks like. */
function BoardMock() {
  return (
    <div className={classes.window} aria-hidden="true">
      <div className={classes.windowBar}>
        <span className={classes.windowDot} />
        <span className={classes.windowDot} />
        <span className={classes.windowDot} />
      </div>
      <div className={classes.board}>
        {MOCK_COLUMNS.map((column) => (
          <div key={column.label} className={classes.column}>
            <div className={classes.columnHead}>
              <span>
                <span className={classes.columnDot} style={{ backgroundColor: column.color }} />
                {column.label}
              </span>
              <span className={classes.count}>{column.cards.length}</span>
            </div>
            {column.cards.map((card) => (
              <div key={card.role} className={classes.card} data-lifted={("lifted" in card && card.lifted) || undefined}>
                <div className={classes.cardRole}>{card.role}</div>
                <div className={classes.cardMeta}>
                  <span className={classes.tag}>{card.source}</span>
                  <span className={"overdue" in card && card.overdue ? classes.overdue : undefined}>
                    {card.meta}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function BoardIcon() {
  return (
    <Icon>
      <rect x="3" y="4" width="5" height="16" rx="1.5" />
      <rect x="10" y="4" width="5" height="10" rx="1.5" />
      <rect x="17" y="4" width="4" height="13" rx="1.5" />
    </Icon>
  );
}

function CalendarIcon() {
  return (
    <Icon>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4" />
    </Icon>
  );
}

function ChartIcon() {
  return (
    <Icon>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </Icon>
  );
}
