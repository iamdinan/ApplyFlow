# decisions.md

Append-only log. Add new entries at the bottom; don't edit old ones. If a decision is reversed, add a new entry that supersedes it.

Format: **Context** (why it came up) · **Decision** · **Consequences**

---

## 001 — Drizzle ORM instead of Prisma
*2026-12-06*
- **Context:** Needed an ORM for Postgres. Prisma is easier to learn; Drizzle is lighter and closer to SQL.
- **Decision:** Drizzle ORM with drizzle-kit for migrations.
- **Consequences:** Schema is written in TypeScript (`db/schema/`). Types come from `$inferSelect`. Better Auth's Drizzle adapter is used for auth tables.

## 002 — Mantine instead of shadcn/ui
*2026-12-06*
- **Context:** Needed a component library. shadcn/ui + Tailwind was the other option.
- **Decision:** Mantine (core, hooks, form, dates, charts, notifications).
- **Consequences:** No Tailwind. Charts via `@mantine/charts` (Recharts underneath) so they match the theme. Interactive components must be client components.

## 003 — Better Auth instead of Auth.js
*2026-12-06*
- **Context:** Auth.js was the first choice, but its maintainers now recommend Better Auth for new projects; Auth.js receives only security patches.
- **Decision:** Better Auth with the Drizzle adapter.
- **Consequences:** Better Auth owns `user`, `session`, `account`, `verification`; there is no app-defined User table. `application.user_id` references Better Auth's text `user.id`.

## 004 — Google as the only sign-in method
*2026-12-06*
- **Context:** Personal app; no need for passwords or email verification flows.
- **Decision:** Google OAuth only.
- **Consequences:** Requires Google Cloud OAuth setup and a published consent screen for production. E2E tests use a seeded test session instead of real Google sign-in.

## 005 — Company stored as text, not a separate table
*2026-12-06*
- **Context:** A Company table helps only when applying to the same company many times.
- **Decision:** `application.company` is a text field.
- **Consequences:** Simpler schema. No per-company grouping. Can be migrated to a table later if needed.

## 006 — Status history table (`status_event`)
*2026-12-06*
- **Context:** Stats like response rate need to know whether an application *ever* reached a status, not just its current one.
- **Decision:** Keep current status on `application` and log every change in `status_event`.
- **Consequences:** Status must only change through `changeStatus()`, which writes both in one transaction. Enables timeline and stats.

## 007 — Neon WebSocket driver instead of HTTP
*2026-12-06*
- **Context:** `changeStatus()` needs an interactive transaction; Neon's HTTP driver doesn't support them.
- **Decision:** Use Drizzle's `neon-serverless` driver with a WebSocket Pool.
- **Consequences:** Slightly more setup than `neon-http`; transactions work as expected.

## 008 — No manual card ordering on the board
*2026-12-06*
- **Context:** Manual ordering needs a position field and reorder logic.
- **Decision:** Cards sorted by `updated_at` descending within each column.
- **Consequences:** Dragging only changes status, not position. Simpler schema and actions.

## 009 — Stretch features deferred
*2026-12-06*
- **Context:** Keep the MVP small and finishable.
- **Decision:** Defer URL autofill, funnel chart, auto-ghosted detection, interview prep notes and CSV import/export.
- **Consequences:** Listed as out of scope in the root `plan.md`. Revisit after the MVP is deployed.

## 010 — Account deletion is a soft delete
*2026-12-06*
- **Context:** Deleting an account should not destroy data; it should only make it disappear from the app.
- **Decision:** `deleteAccount` sets `user.deactivated_at` (a Better Auth `additionalField`) and ends sessions. No rows are deleted. Related data is hidden implicitly because all queries are scoped to the session user.
- **Consequences:** Data model change to `user` only. Deactivated users cannot sign in and there is no reactivation in this version. Individual application deletion is unchanged (hard delete, cascades). Data is retained indefinitely, which has privacy implications to revisit before sharing the app with others. Supersedes the "delete user (cascades)" behavior in the original spec.

## 011 — Separate Neon branches per environment
*2026-12-06*
- **Context:** Local development and E2E tests write throwaway data and run migrations; doing that against the production database risks real data. Neon branches are cheap copy-on-write copies of a database.
- **Decision:** One Neon project with branches `main` (production, Vercel), `dev` (child of `main`, local `npm run dev`) and `test` (child of `main`, Playwright E2E). Each environment points at its branch through `DATABASE_URL`. Schema changes ship as committed `drizzle-kit generate` migrations, applied to `dev` first and to `main` only on deploy; `drizzle-kit push` is never used against `main`. Per-PR preview branches (Neon's Vercel integration) are deferred.
- **Consequences:** No code change beyond reading `DATABASE_URL`. `dev` and `test` can be reset from `main` at any time. E2E needs its own `DATABASE_URL` (set up in M8). Migration files in `drizzle/` are the only path for schema changes to production.

## 012 — Better Auth tables use `timestamp` (no time zone)
*2026-12-06*
- **Context:** AGENTS.md says timestamps are `timestamptz`, but the Better Auth CLI generates Drizzle `timestamp(...)` columns for `user`, `session`, `account` and `verification`, with no option to change it, and `db/schema/auth.ts` must not be hand-edited.
- **Decision:** Keep the generated `timestamp` columns for Better Auth tables (including `user.deactivated_at`). Application tables (`application`, `status_event`, `interview`, `contact`) still use `timestamptz`.
- **Consequences:** Values in auth tables are UTC by convention: Drizzle writes `Date`s as UTC ISO strings and reads them back as UTC, and Neon's default session time zone is GMT, so `now()` defaults are UTC too. Don't change the database or role time zone. Revisit if the Better Auth generator gains a time zone option.

## 013 — Session guard in pages, not the `(app)` layout
*2026-12-06*
- **Context:** The plan put the session guard in `(app)/layout.tsx`. With Cache Components (Next.js 16), a layout that redirects instead of rendering `{children}` drops the page segment and fails instant-navigation validation, and layouts don't re-run on client navigation between sibling pages, so a layout-only check isn't a reliable guard.
- **Decision:** The `(app)` layout always renders the AppShell and `{children}`; the avatar menu reads the session behind its own `<Suspense>`. Each `(app)` page calls `requireUser()` from `lib/session.ts` inside a `<Suspense>` boundary, which redirects to `/sign-in` when there is no session or the user is deactivated. Server Actions still check the session themselves (hard rule 4).
- **Consequences:** Every new `(app)` page must call `requireUser()`; it also returns the user id needed to scope queries. Static parts of a page (titles) can render before the redirect, so no user data may sit outside the guarded boundary.

## 014 — No landing page; `/` redirects to sign-in (superseded by 015)
*2026-12-06*
- **Context:** A marketing landing page added little for a personal tracker and duplicated the sign-in page's purpose.
- **Decision:** Remove the landing page. `/` is a temporary (307) redirect to `/sign-in` in `next.config.ts`; the sign-in page already sends signed-in users on to `/dashboard`.
- **Consequences:** The sign-in page is the front door. Existing links to `/` (sign-out, logos, 404) keep working through the redirect, at the cost of one extra hop.

## 015 — Landing page at `/`, modelled on common SaaS layouts
*2026-12-06*
- **Context:** With `/` redirecting to sign-in, a signed-out visitor only saw a Google button, which explains little to anyone new (decision 014). The earlier landing page was rejected for too many sign-in buttons and for looking like plain sections.
- **Decision:** Remove the redirect and build a landing page following common SaaS landing references (Dribbble job-tracker and kanban shots, e.g. Flowboard): header with section links and Sign in; centred hero with a single Get started button and a framed app-window mock of the board; a bento grid where each feature card shows a small slice of the real UI (Today, stats, timeline, interviews and contacts); a three-step how-it-works; a closing privacy panel. Only the header Sign in and the hero Get started lead to `/sign-in`. No logos, testimonials, pricing or usage numbers, since none would be true for a personal app. All mock data is decorative and `aria-hidden`.
- **Consequences:** Links to `/` (sign-out, delete account, logos, 404) land on the landing page again. Signed-in visitors see Open dashboard in the header instead of Sign in.

## 016 — The app is called ApplyFlow
*2026-12-06*
- **Context:** The UI used the placeholder name "Job Tracker" and the page title "Job Application Tracker".
- **Decision:** Name the app ApplyFlow. The logo, page title, sign-in heading, landing copy and aria-labels use it, and so does the npm package name (`applyflow`).
- **Consequences:** The repository folder keeps its old name. The app name on the Google OAuth consent screen is set in Google Cloud Console, not in code, so it has to be changed there.

## 017 — A vertical list view next to the kanban board
*2026-12-07*
- **Context:** The board has seven fixed-width columns (about 1,950px), so on most screens, and on every phone, users scroll sideways to follow their applications.
- **Decision:** Keep the kanban and add a List view on `/board`, switched with a Board / List control. The list stacks one collapsible section per status vertically, in board order, with counts; `REJECTED` and `GHOSTED` start collapsed. Status changes there use a status select on each card, which goes through `changeStatus()` like a drag on the board. With no saved choice, the view defaults to List below Mantine's `md` breakpoint and Board at `md` and up. A user's choice is saved per device in `localStorage`, not in the database, since the right view depends on the screen. This is a new milestone (M8) before Tests & deploy, which becomes M9.
- **Consequences:** No data model change and no new dependencies. Until the client reads the screen size and the saved choice, the page can't know which view to show, so it renders a loading state for the view area first to avoid a flash of the wrong view. The M9 E2E flow still drags a card on the board view.

## 018 — List is the default board view on every screen
*2026-12-07*
- **Context:** Decision 017 made List the default only below the `md` breakpoint. Even on wide screens the seven columns don't fit, and the list shows every status without scrolling sideways.
- **Decision:** The list is the primary view of `/board` and the default on every screen size; it comes first in the switch (List / Board). The kanban stays as the other option, and a saved choice per device still wins. This replaces the screen-size default in 017.
- **Consequences:** The view no longer depends on a media query. The page still waits for the client to read the saved choice, with a list-shaped skeleton in the meantime. The M9 E2E flow has to switch to Board before dragging a card.

## 019 — The logo mark is the favicon
*2026-12-07*
- **Context:** The favicon was still the default `favicon.ico` from Create Next App. The logo only exists as the `LogoMark` component, which colours itself with Mantine CSS variables that a favicon file can't read.
- **Decision:** `src/app/icon.svg` copies the mark's shapes with the brand colour hardcoded (`#5450e4`, brand-6). `src/app/apple-icon.tsx` draws the same mark to a 180×180 PNG with `ImageResponse` from `next/og`, with square corners because iOS applies its own mask. The default `favicon.ico` is removed.
- **Consequences:** No new dependencies. `apple-icon.tsx` is a Next.js metadata route, prerendered at build time, not an API route, so hard rule 5 still holds. The mark is now defined in three places: if it changes, update `logo.tsx`, `icon.svg` and `apple-icon.tsx` together. `/favicon.ico` returns 404; browsers use the `<link rel="icon">` SVG instead.

## 020 — Today view sections are capped, not split into tabs
*2026-12-07*
- **Context:** The dashboard puts the Today view above the stats and charts. Overdue has no lower date bound and the list had no limit, so a backlog of next actions (say 100) pushed the stats a long scroll down. Splitting the dashboard into two tabs (actions / stats) was considered.
- **Decision:** Keep one page and cap each Today section: the first 5 rows, then a "Show all N" / "Show less" toggle. Overdue starts collapsed (header and count only) when it holds more than 10 items. The limits live in `lib/today.ts` (`TODAY_PREVIEW_ROWS`, `OVERDUE_COLLAPSE_AT`) and are unit tested. Tabs would only move the problem, since the actions tab would still be one unbounded list, and they would hide half of the landing page behind a click.
- **Consequences:** No query or data model change; the server still sends every matching action and the badges show full counts. The page stays at most about 15 rows above the stats. If the stats grow (funnel, time to response), tabs can be revisited as URL-driven tabs (`/dashboard?tab=stats`) on top of this cap.

## 021 — E2E tests seed their own session and run a production build
*2026-12-14*
- **Context:** Google sign-in can't be automated, and decision 011 gives E2E its own Neon branch without saying how tests sign in or how the branch is kept clean.
- **Decision:** A Playwright setup project inserts a user and a session into the `TEST_DATABASE_URL` database and signs the session cookie with `BETTER_AUTH_SECRET`; no test-only code or plugin is added to the app. It applies pending migrations first, and a teardown deletes every `@e2e.applyflow.test` user, so the branch doesn't need resetting. Playwright builds the app and serves it on port 3100.
- **Consequences:** A test run takes a build first, but it exercises what gets deployed and can't reuse a dev server that points at another database. The cookie name and signature format are Better Auth's: an upgrade that changes them fails in the setup step. The suite runs two workers, because many browsers at once made the signed-out redirects exceed their timeout.

## 022 — E2E tests run on the `dev` branch
*2026-12-14*
- **Context:** Decision 011 gave Playwright its own `test` Neon branch. Since decision 021 each run adds and deletes its own user, so a separate branch adds setup without protecting much on a personal project.
- **Decision:** No `test` branch. Locally, `TEST_DATABASE_URL` holds the same connection string as `DATABASE_URL` (`dev`). It stays a separate variable with no fallback, so the tests never write to a database that wasn't chosen for them. This replaces the `test` branch in decision 011.
- **Consequences:** A test run writes to development data: it applies pending migrations and deletes only `@e2e.applyflow.test` users. An interrupted run can leave one behind until the next run's cleanup. `main` must never be used.

## 023 — CI runs each check as its own GitHub Actions job
*2026-12-14*
- **Context:** The checks only ran locally, so a pull request showed nothing about whether it was safe to merge.
- **Decision:** One workflow with five parallel jobs: type check, lint, build, unit tests and E2E. It runs on pull requests to `main` and pushes to `main`. The build job uses placeholder values, since it never connects to anything. E2E reads the `TEST_DATABASE_URL` repository secret (the `dev` branch, decision 022) and makes a new `BETTER_AUTH_SECRET` each run.
- **Consequences:** A failure names the check that broke, at the cost of installing dependencies five times. E2E jobs run one at a time, because each run's cleanup deletes every test user; a local run at the same time as a CI run can still collide. A pull request with a new migration applies it to `dev`. Playwright's timeouts are longer (60s a test, 15s an assertion), since the database can be slow to answer.

## 024 — The Google consent screen stays in Testing
*2026-12-15*
- **Context:** The app is deployed with only its `vercel.app` address, and Google Cloud would not allow publishing the consent screen. Publishing was part of M9.
- **Decision:** Don't publish. Sign-in asks Google only for name, email address and profile, and Google's documentation says the test-user list, the 7-day expiry and the 100-user cap of Testing don't apply to such requests ([Manage App Audience](https://support.google.com/cloud/answer/15549945)).
- **Consequences:** Anyone with a Google account can sign in, so the test-user list is not access control; limiting who gets in would need a check in the app. Strangers' data can end up in the database, with no privacy policy page and no real deletion (revisit decision 010). Requesting any further Google scope would bring the Testing limits back.

## 025 — A privacy policy page, with erasure on request
*2026-12-15*
- **Context:** Anyone with a Google account can sign in (024), but there was no privacy policy, and closing an account only hides its data (010).
- **Decision:** A static public page at `/privacy`, linked from the landing and sign-in pages. It states that closing an account does not erase data, and offers permanent erasure on request.
- **Consequences:** Erasure is manual: confirm the request comes from the account's email address, then delete the `user` row, which cascades to everything else. The page has to change whenever what is stored, or who processes it, changes. It needs a real contact address before it is deployed.

## 026 — Search metadata for public pages, and Vercel Web Analytics
*2026-12-27*
- **Context:** The site had one title for every page and no sitemap, robots file, canonical links or link preview image, and there was no way to see whether anyone visits.
- **Decision:** `/`, `/sign-in` and `/privacy` get their own titles, canonical links and a sitemap entry; the landing page also gets structured data. `(app)` pages are `noindex` through their layout and are deliberately not blocked in `robots.txt`, because a blocked crawler never sees the tag. The production address is a constant in `lib/site.ts`, not an env var, so that preview and test builds still point at production. Visits are counted with `@vercel/analytics` (new dependency), which uses no cookies. Query strings and application IDs are removed before an address is sent (`lib/analytics.ts`).
- **Consequences:** `robots.ts`, `sitemap.ts` and `opengraph-image.tsx` are metadata routes prerendered at build time, so hard rule 5 still holds. A new public page needs its own metadata and a sitemap entry. `opengraph-image.tsx` is another copy of the logo mark (decision 019). The privacy page now describes the statistics.
