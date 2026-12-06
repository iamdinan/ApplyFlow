import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { ColorSchemeToggle } from "@/components/layout/color-scheme-toggle";
import { LinkButton } from "@/components/layout/link-button";
import { Logo } from "@/components/layout/logo";
import { getSession } from "@/lib/session";
import classes from "./landing.module.css";

export default function LandingPage() {
  return (
    <div className={classes.page}>
      <header>
        <Container size="lg" className={classes.headerInner}>
          <Link href="/" className={classes.plainLink} aria-label="Job Tracker home">
            <Logo size={28} textSize="md" />
          </Link>
          <Group gap="sm">
            <ColorSchemeToggle />
            <Suspense fallback={null}>
              <DashboardLink />
            </Suspense>
          </Group>
        </Container>
      </header>

      <main>
        <section className={classes.hero}>
          <Container size="lg">
            <Stack align="center" gap="md" ta="center">
              <Title order={1} className={classes.headline}>
                Know where every application stands, and{" "}
                <span className={classes.accent}>what to do next.</span>
              </Title>
              <Text size="lg" c="dimmed" maw={560}>
                A simple board for your job and internship applications. Track each one
                from wishlist to offer and never miss a follow-up.
              </Text>
              <Stack gap={8} align="center" mt="sm">
                <GoogleSignInButton withLogo variant="default" size="md" className={classes.googleButton} />
                <Text size="xs" c="dimmed">
                  Your applications are private to your account.
                </Text>
              </Stack>
            </Stack>

            <BoardMock />
          </Container>
        </section>

        <section className={classes.features} aria-label="Features">
          <Container size={820}>
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing={40} verticalSpacing={32}>
              <Feature icon={<BoardIcon />} title="Board">
                Drag applications between statuses. Every move is logged on the timeline.
              </Feature>
              <Feature icon={<CalendarIcon />} title="Today">
                Next actions grouped into overdue, today and the coming week.
              </Feature>
              <Feature icon={<ChartIcon />} title="Stats">
                Response and interview rates, and which sources bring replies.
              </Feature>
            </SimpleGrid>
          </Container>
        </section>
      </main>

      <footer className={classes.footer}>
        <Container size="lg">
          <Text size="xs" c="dimmed">
            Job Tracker · A personal tracker for job and internship applications.
          </Text>
        </Container>
      </footer>
    </div>
  );
}

/** Signed-in visitors get a way back into the app; others sign in from the hero. */
async function DashboardLink() {
  const session = await getSession();
  if (!session || session.user.deactivatedAt) return null;
  return (
    <LinkButton href="/dashboard" variant="default">
      Open dashboard
    </LinkButton>
  );
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div>
      <Group gap={10} wrap="nowrap">
        <span className={classes.featureIcon} aria-hidden="true">
          {icon}
        </span>
        <Text fw={600}>{title}</Text>
      </Group>
      <Text size="sm" c="dimmed" mt={8}>
        {children}
      </Text>
    </div>
  );
}

const MOCK_COLUMNS = [
  {
    label: "Applied",
    color: "var(--mantine-color-blue-6)",
    cards: [
      { role: "Frontend Engineer", source: "LinkedIn", meta: "3 days ago" },
      { role: "Data Analyst", source: "Careers page", meta: "6 days ago" },
    ],
  },
  {
    label: "Interviewing",
    color: "var(--mantine-color-brand-6)",
    cards: [
      { role: "Product Designer", source: "Referral", meta: "Next: Fri", lifted: true },
      { role: "Backend Engineer", source: "LinkedIn", meta: "Round 2" },
    ],
  },
  {
    label: "Offer",
    color: "var(--mantine-color-green-6)",
    cards: [{ role: "Mobile Developer", source: "Referral", meta: "Reply by Mon" }],
  },
];

/** Decorative only: what the board looks like. */
function BoardMock() {
  return (
    <div className={classes.mock} aria-hidden="true">
      {MOCK_COLUMNS.map((column) => (
        <div key={column.label} className={classes.column}>
          <div className={classes.columnHead}>
            <span className={classes.columnDot} style={{ backgroundColor: column.color }} />
            {column.label}
            <span className={classes.count}>{column.cards.length}</span>
          </div>
          {column.cards.map((card) => (
            <div key={card.role} className={classes.card} data-lifted={("lifted" in card && card.lifted) || undefined}>
              <div className={classes.cardRole}>{card.role}</div>
              <div className={classes.cardMeta}>
                <span>{card.source}</span>
                <span>{card.meta}</span>
              </div>
            </div>
          ))}
        </div>
      ))}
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
