import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Container, Group, SimpleGrid, Stack, Text, Title } from "@mantine/core";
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
            <Logo size={28} textSize="md" />
          </Link>
          <Group gap="sm">
            <ColorSchemeToggle />
            <Suspense fallback={<SignInLink />}>
              <HeaderAction />
            </Suspense>
          </Group>
        </Container>
      </header>

      <main>
        <section className={classes.hero}>
          <Container size="lg">
            <Stack align="center" gap="md" ta="center">
              <Text className={classes.eyebrow}>For job and internship applications</Text>
              <Title order={1} className={classes.headline}>
                Know where every application stands, and{" "}
                <span className={classes.accent}>what to do next.</span>
              </Title>
              <Text size="lg" c="dimmed" maw={560}>
                A simple board for your job search. Track each application from wishlist to
                offer, never miss a follow-up, and see which sources actually reply.
              </Text>
              <Stack gap={10} align="center" mt="sm">
                <LinkButton href="/sign-in" size="md" className={classes.cta} rightSection={<ArrowIcon />}>
                  Get started
                </LinkButton>
                <Text size="xs" c="dimmed">
                  Sign in with Google. Your applications stay private to your account.
                </Text>
              </Stack>
            </Stack>
          </Container>
        </section>

        <section className={classes.previewBand} aria-label="Board preview">
          <Container size="lg">
            <BoardMock />
          </Container>
        </section>

        <section className={classes.section} aria-labelledby="features-title">
          <Container size="lg">
            <SectionHeading
              id="features-title"
              kicker="Features"
              title="Three views for the whole search"
              text="From the first application to the final offer, without spreadsheets."
            />
            <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg" mt={40}>
              <Feature icon={<BoardIcon />} title="Board">
                Drag applications between Wishlist, Applied, Interviewing, Offer and more.
                Every move is logged on the timeline.
              </Feature>
              <Feature icon={<CalendarIcon />} title="Today">
                Next actions grouped into overdue, today and the coming week, each one done
                with a click.
              </Feature>
              <Feature icon={<ChartIcon />} title="Stats">
                Response and interview rates, applications per week, and which sources bring
                replies.
              </Feature>
            </SimpleGrid>
          </Container>
        </section>

        <section className={classes.section} aria-labelledby="steps-title">
          <Container size="lg">
            <SectionHeading
              id="steps-title"
              kicker="How it works"
              title="Up and running in a minute"
            />
            <ol className={classes.steps}>
              <Step n={1} title="Add an application">
                Company, role, source and a link to the posting.
              </Step>
              <Step n={2} title="Move it along">
                Drag the card as you hear back. The timeline keeps the history.
              </Step>
              <Step n={3} title="Follow up on time">
                Set a next action and it shows up on your dashboard when it&apos;s due.
              </Step>
            </ol>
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

function SectionHeading({
  id,
  kicker,
  title,
  text,
}: {
  id: string;
  kicker: string;
  title: string;
  text?: string;
}) {
  return (
    <Stack gap={6} align="center" ta="center">
      <Text className={classes.kicker}>{kicker}</Text>
      <Title order={2} id={id} className={classes.sectionTitle}>
        {title}
      </Title>
      {text && (
        <Text c="dimmed" maw={520}>
          {text}
        </Text>
      )}
    </Stack>
  );
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className={classes.feature}>
      <span className={classes.featureIcon} aria-hidden="true">
        {icon}
      </span>
      <Text fw={600} size="lg" mt="md">
        {title}
      </Text>
      <Text size="sm" c="dimmed" mt={6}>
        {children}
      </Text>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className={classes.step}>
      <span className={classes.stepNumber} aria-hidden="true">
        {n}
      </span>
      <div>
        <Text fw={600}>{title}</Text>
        <Text size="sm" c="dimmed" mt={4}>
          {children}
        </Text>
      </div>
    </li>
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
                <span className={classes.tag}>{card.source}</span>
                <span>{card.meta}</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function Icon({ children, size = 20 }: { children: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function ArrowIcon() {
  return (
    <Icon size={16}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Icon>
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
