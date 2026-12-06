import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { Button, Container, Group, Stack, Text, Title } from "@mantine/core";
import { ColorSchemeToggle } from "@/components/layout/color-scheme-toggle";
import { LinkButton } from "@/components/layout/link-button";
import { Logo, LogoMark } from "@/components/layout/logo";
import { getSession } from "@/lib/session";
import classes from "./landing.module.css";

// Structure follows common SaaS landing pages: hero with one primary call to
// action and a product window, a bento grid of features that each show a piece
// of the real UI, a short how-it-works, and a closing trust panel. Only the
// header Sign in and the hero Get started lead to /sign-in.
export default function LandingPage() {
  return (
    <div className={classes.page}>
      <header className={classes.header}>
        <Container size="lg" className={classes.headerInner}>
          <Link href="/" className={classes.plainLink} aria-label="Job Tracker home">
            <Logo size={28} textSize="md" />
          </Link>
          <nav className={classes.nav} aria-label="Page sections">
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
          </nav>
          <Group gap="sm" wrap="nowrap">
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
            <Stack align="center" gap="lg" ta="center">
              <span className={classes.pill}>
                <span className={classes.pillDot} />
                For job and internship applications
              </span>
              <Title order={1} className={classes.headline}>
                Your whole job search,{" "}
                <span className={classes.accent}>on one clear board.</span>
              </Title>
              <Text className={classes.lead}>
                Track every application from wishlist to offer, know what to follow up on
                today, and see which sources actually reply.
              </Text>
              <Group gap="sm" justify="center" mt={4}>
                <LinkButton href="/sign-in" size="md" rightSection={<ArrowIcon />}>
                  Get started
                </LinkButton>
                {/* A plain anchor: next/link fails to re-scroll when the URL
                    already ends in #features. */}
                <Button component="a" href="#features" size="md" variant="default">
                  See what&apos;s inside
                </Button>
              </Group>
            </Stack>
            <AppWindow />
          </Container>
        </section>

        <section id="features" className={classes.section} aria-labelledby="features-title">
          <Container size="lg">
            <SectionHeading
              id="features-title"
              kicker="Features"
              title="Built for every step of the search"
              text="One place for the applications, the follow-ups and the numbers, instead of a spreadsheet and a pile of reminders."
            />
            <div className={classes.bento}>
              <BentoCard
                title="Know what's next"
                text="Next actions grouped into overdue, today and this week. Tick one off and it's gone."
                visual={<TodayVisual />}
              />
              <BentoCard
                wide
                title="See what's working"
                text="Response and interview rates, applications per week, and which sources bring replies."
                visual={<StatsVisual />}
              />
              <BentoCard
                wide
                title="A history you don't have to keep"
                text="Every status change is logged with its date, so you can see how long each stage took."
                visual={<TimelineVisual />}
              />
              <BentoCard
                title="Interviews and contacts"
                text="Rounds, times and the people you spoke to, kept with the application."
                visual={<DetailsVisual />}
              />
            </div>
          </Container>
        </section>

        <section
          id="how-it-works"
          className={`${classes.section} ${classes.tinted}`}
          aria-labelledby="steps-title"
        >
          <Container size="lg">
            <SectionHeading id="steps-title" kicker="How it works" title="Up and running in a minute" />
            <ol className={classes.steps}>
              <Step n={1} title="Sign in with Google">
                No new password. Your account is created the first time you sign in.
              </Step>
              <Step n={2} title="Add your applications">
                Company, role, source and the posting link. Add a next action if there&apos;s a
                follow-up.
              </Step>
              <Step n={3} title="Keep them moving">
                Drag cards as you hear back, and check the dashboard for what&apos;s due.
              </Step>
            </ol>
          </Container>
        </section>

        <section className={classes.section} aria-labelledby="privacy-title">
          <Container size="lg">
            <div className={classes.privacy}>
              <div>
                <Title order={2} id="privacy-title" c="white" className={classes.sectionTitle}>
                  Private to you, by default.
                </Title>
                <Text c="white" opacity={0.85} mt="sm" maw={480}>
                  Your job search is personal. Job Tracker keeps it that way.
                </Text>
              </div>
              <ul className={classes.privacyList}>
                <PrivacyPoint>Only you can see your applications, notes and contacts.</PrivacyPoint>
                <PrivacyPoint>Google sign-in only, so there&apos;s no password to leak.</PrivacyPoint>
                <PrivacyPoint>Delete your account from Settings whenever you like.</PrivacyPoint>
              </ul>
            </div>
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
    <Stack gap={10} align="center" ta="center">
      <Text className={classes.kicker}>{kicker}</Text>
      <Title order={2} id={id} className={classes.sectionTitle}>
        {title}
      </Title>
      {text && (
        <Text c="dimmed" size="lg" maw={560}>
          {text}
        </Text>
      )}
    </Stack>
  );
}

function BentoCard({
  title,
  text,
  visual,
  wide = false,
}: {
  title: string;
  text: string;
  visual: ReactNode;
  wide?: boolean;
}) {
  return (
    <article className={classes.bentoCard} data-wide={wide || undefined}>
      <div className={classes.visual} aria-hidden="true">
        {visual}
      </div>
      <div className={classes.bentoText}>
        <Title order={3} fz="lg">
          {title}
        </Title>
        <Text size="sm" c="dimmed" mt={6}>
          {text}
        </Text>
      </div>
    </article>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className={classes.step}>
      <span className={classes.stepNumber} aria-hidden="true">
        {n}
      </span>
      <Text fw={600} size="lg" mt="md">
        {title}
      </Text>
      <Text size="sm" c="dimmed" mt={6} maw={300}>
        {children}
      </Text>
    </li>
  );
}

function PrivacyPoint({ children }: { children: ReactNode }) {
  return (
    <li className={classes.privacyPoint}>
      <span className={classes.privacyIcon} aria-hidden="true">
        <CheckIcon />
      </span>
      <Text c="white">{children}</Text>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Decorative product visuals. Sample data only; all of it is aria-hidden.

const MOCK_COLUMNS = [
  {
    label: "Wishlist",
    color: "var(--mantine-color-gray-5)",
    cards: [{ company: "Halcyon", role: "Platform Engineer", source: "Careers page", meta: "Saved 2d" }],
  },
  {
    label: "Applied",
    color: "var(--mantine-color-blue-6)",
    cards: [
      { company: "Lumen", role: "Frontend Engineer", source: "LinkedIn", meta: "3 days" },
      { company: "Fieldnote", role: "Data Analyst", source: "Campus", meta: "6 days" },
    ],
  },
  {
    label: "Interviewing",
    color: "var(--mantine-color-brand-6)",
    cards: [
      { company: "Orbit Labs", role: "Product Designer", source: "Referral", meta: "Fri 10:00", lifted: true },
      { company: "Brightpath", role: "Backend Engineer", source: "LinkedIn", meta: "Round 2" },
    ],
  },
  {
    label: "Offer",
    color: "var(--mantine-color-green-6)",
    cards: [{ company: "Nimbus", role: "Mobile Developer", source: "Referral", meta: "Reply by Mon" }],
  },
];

/** A framed app window showing the board. */
function AppWindow() {
  return (
    <div className={classes.window} aria-hidden="true">
      <div className={classes.windowBar}>
        <span />
        <span />
        <span />
      </div>
      <div className={classes.windowBody}>
        <div className={classes.mockSidebar}>
          <div className={classes.mockBrand}>
            <LogoMark size={22} />
            Job Tracker
          </div>
          {["Dashboard", "Board", "New application", "Settings"].map((item) => (
            <div key={item} className={classes.mockNav} data-active={item === "Board" || undefined}>
              <span className={classes.mockNavIcon} />
              {item}
            </div>
          ))}
        </div>
        <div className={classes.mockMain}>
          <div className={classes.mockTop}>
            <div>
              <div className={classes.mockTitle}>Board</div>
              <div className={classes.mockSub}>6 active applications</div>
            </div>
            <span className={classes.mockButton}>+ New application</span>
          </div>
          <div className={classes.mockColumns}>
            {MOCK_COLUMNS.map((column) => (
              <div key={column.label} className={classes.mockColumn}>
                <div className={classes.mockColumnHead}>
                  <span className={classes.dot} style={{ backgroundColor: column.color }} />
                  {column.label}
                  <span className={classes.mockCount}>{column.cards.length}</span>
                </div>
                {column.cards.map((card) => (
                  <div
                    key={card.role}
                    className={classes.mockCard}
                    data-lifted={("lifted" in card && card.lifted) || undefined}
                  >
                    <div className={classes.mockCompany}>{card.company}</div>
                    <div className={classes.mockRole}>{card.role}</div>
                    <div className={classes.mockMeta}>
                      <span className={classes.mockTag}>{card.source}</span>
                      <span>{card.meta}</span>
                    </div>
                    {"lifted" in card && card.lifted && <CursorIcon />}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const TODAY_GROUPS = [
  { label: "Overdue", tone: "red", item: "Follow up with recruiter", meta: "Lumen · yesterday" },
  { label: "Today", tone: "brand", item: "Prep system design notes", meta: "Brightpath · 4:00 PM" },
  { label: "This week", tone: "gray", item: "Send thank-you email", meta: "Orbit Labs · Thu" },
];

function TodayVisual() {
  return (
    <div className={classes.todayList}>
      {TODAY_GROUPS.map((group) => (
        <div key={group.label}>
          <div className={classes.miniLabel} data-tone={group.tone}>
            {group.label}
          </div>
          <div className={classes.miniRow}>
            <span className={classes.check} />
            <div>
              <div className={classes.miniTitle}>{group.item}</div>
              <div className={classes.miniMeta}>{group.meta}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const WEEKLY = [3, 5, 2, 6, 4, 7, 5, 8];

function StatsVisual() {
  const max = Math.max(...WEEKLY);
  return (
    <div className={classes.statsVisual}>
      <div className={classes.statTiles}>
        <div className={classes.miniPanel}>
          <div className={classes.miniMeta}>Response rate</div>
          <div className={classes.statValue}>38%</div>
        </div>
        <div className={classes.miniPanel}>
          <div className={classes.miniMeta}>Interview rate</div>
          <div className={classes.statValue}>17%</div>
        </div>
      </div>
      <div className={classes.miniPanel}>
        <div className={classes.miniMeta}>Applications per week</div>
        <div className={classes.bars}>
          {WEEKLY.map((value, i) => (
            <span key={i} className={classes.bar} style={{ height: `${(value / max) * 100}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

const TIMELINE = [
  { label: "Wishlist", date: "Mar 2", color: "var(--mantine-color-gray-5)", optional: true },
  { label: "Applied", date: "Mar 4", color: "var(--mantine-color-blue-6)" },
  { label: "Assessment", date: "Mar 10", color: "var(--mantine-color-cyan-6)", optional: true },
  { label: "Interviewing", date: "Mar 18", color: "var(--mantine-color-brand-6)" },
  { label: "Offer", date: "Apr 2", color: "var(--mantine-color-green-6)" },
];

function TimelineVisual() {
  return (
    <div className={classes.timelineWrap}>
      <ol className={classes.timeline}>
        {TIMELINE.map((step) => (
          <li key={step.label} className={classes.tlStep} data-optional={step.optional || undefined}>
            <span className={classes.tlDot} style={{ backgroundColor: step.color }} />
            <span className={classes.miniTitle}>{step.label}</span>
            <span className={classes.miniMeta}>{step.date}</span>
          </li>
        ))}
      </ol>
      <div className={classes.tlSummary}>Applied to offer in 29 days</div>
    </div>
  );
}

function DetailsVisual() {
  return (
    <div className={classes.detailStack}>
      <div className={classes.miniRow}>
        <span className={classes.calTile}>
          <span className={classes.calMonth}>Thu</span>
          <span className={classes.calDay}>14</span>
        </span>
        <div>
          <div className={classes.miniTitle}>Technical interview</div>
          <div className={classes.miniMeta}>14:00 · Video call</div>
        </div>
      </div>
      <div className={classes.miniRow}>
        <span className={classes.avatar}>PS</span>
        <div>
          <div className={classes.miniTitle}>Priya Shah</div>
          <div className={classes.miniMeta}>Recruiter · Orbit Labs</div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Icons

function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

function CursorIcon() {
  return (
    <svg className={classes.cursor} width="20" height="20" viewBox="0 0 24 24">
      <path
        d="M5 3l14 7-6.2 1.8L10 18z"
        fill="var(--mantine-color-gray-9)"
        stroke="#fff"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
