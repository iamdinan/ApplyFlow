import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Container, List, ListItem, Stack, Text, Title } from "@mantine/core";
import { SiteFooter, SiteHeader } from "@/components/layout/site-chrome";
import landing from "../landing.module.css";
import classes from "./privacy.module.css";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What ApplyFlow stores about you, why, and how to have it erased.",
  alternates: { canonical: "/privacy" },
};

// TODO: replace with a real contact address before deploying.
const CONTACT = "dinan.mirror@gmail.com";

// Every statement here describes what the code does. Change this page (and the
// date) whenever what the app stores, or who it shares it with, changes.
const LAST_UPDATED = "27 December 2026";

export default function PrivacyPage() {
  return (
    <div className={`${landing.page} ${classes.page}`}>
      <SiteHeader />

      <main className={classes.main}>
        <div className={`${landing.hero} ${classes.hero}`}>
          <Container size="sm">
            <Stack align="center" gap="sm" ta="center">
              <Text className={landing.kicker}>Your data</Text>
              <Title order={1} className={landing.headline}>
                Privacy policy
              </Title>
              <Text className={landing.lead}>
                ApplyFlow is a personal project run by Dinan that helps you track job and
                internship applications. This page explains what it stores about you and what
                happens to it.
              </Text>
              <span className={landing.pill}>
                <span className={landing.pillDot} />
                Last updated {LAST_UPDATED}
              </span>
            </Stack>
          </Container>
        </div>

        <Container size="sm">
          <Stack gap="md">
          <Section title="What is stored">
            <List spacing="xs">
              <ListItem>
                <b>From Google, when you sign in:</b> your name, email address, profile photo link,
                Google account ID and the sign-in tokens Google issues. ApplyFlow never sees your
                Google password.
              </ListItem>
              <ListItem>
                <b>What you add:</b> applications and their status history, notes, next actions,
                interviews and contacts.
              </ListItem>
              <ListItem>
                <b>About your sign-in sessions:</b> IP address and browser type, along with when the
                session started and when it expires.
              </ListItem>
              <ListItem>
                <b>Anonymous visit statistics:</b> pages visited, the site you came from, approximate
                location, browser, operating system and device type. They are not linked to your
                account, and the IDs of your applications are removed first.
              </ListItem>
            </List>
            <Text>
              Contacts you save are details about other people. Only add what you need for your job
              search.
            </Text>
          </Section>

          <Section title="How it is used">
            <Text>
              Your data is used to sign you in and to show you your own applications, reminders and
              statistics. Visit statistics show how much ApplyFlow is used. Nothing is sold or used
              for advertising.
            </Text>
          </Section>

          <Section title="Who can access it">
            <Text>
              Other users cannot see your data. The person who runs ApplyFlow has access to the
              database in order to operate it. These services are involved in running the app:
            </Text>
            <List spacing="xs">
              <ListItem>
                <b>Google</b> handles sign-in and serves your profile photo.
              </ListItem>
              <ListItem>
                <b>Vercel</b> hosts the app, keeps standard request logs and provides the visit
                statistics (Vercel Web Analytics).
              </ListItem>
              <ListItem>
                <b>Neon</b> hosts the database.
              </ListItem>
            </List>
          </Section>

          <Section title="Cookies and browser storage">
            <Text>
              ApplyFlow uses cookies only to sign you in and keep you signed in. Your browser also
              remembers your light or dark theme and your list or board view. Visit statistics do
              not use cookies.
            </Text>
          </Section>

          <Section title="Deleting your data">
            <List spacing="xs">
              <ListItem>
                Deleting an application, interview or contact removes it from the database.
              </ListItem>
              <ListItem>
                Closing your account in Settings signs you out and hides your data.{" "}
                <b>It does not erase it.</b> You cannot sign in again afterwards.
              </ListItem>
              <ListItem>
                To have your account and all its data permanently erased, contact us from the email
                address on your account. You can ask before or after closing it.
              </ListItem>
            </List>
            <Text>Erased data may remain in database backups for a limited time.</Text>
          </Section>

          <Section title="Changes">
            <Text>
              If this policy changes, the new version is posted here with an updated date.
            </Text>
          </Section>

            <section className={classes.contact} aria-labelledby="contact-title">
              <Title order={2} id="contact-title" fz="xl" c="white">
                Contact
              </Title>
              <Text c="white" opacity={0.9} mt="xs">
                For erasure requests, a copy of your data, a correction or any other privacy
                question: <b>{CONTACT}</b>
              </Text>
            </section>
          </Stack>
        </Container>
      </main>

      <SiteFooter />
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={classes.card}>
      <Title order={2} fz="lg" mb="sm">
        {title}
      </Title>
      <Stack gap="sm">{children}</Stack>
    </section>
  );
}
