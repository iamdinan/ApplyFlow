# plan.md

## Goal
A personal web app that shows where every job application stands, what needs doing next, and which sources produce responses. Single user per account; each user sees only their own data.

## Out of scope (this version)
Job URL scraping/autofill · funnel (Sankey) charts · automatic "ghosted" detection · interview prep notes · CSV import/export · separate Company table · email/push notifications · teams or sharing.

---

## Features

### Statuses
`WISHLIST → APPLIED → ASSESSMENT → INTERVIEWING → OFFER`, plus `REJECTED` and `GHOSTED` (set manually).
- Any status can move to any other.
- Every change is logged (see `docs/architecture.md` → status rules).

### Board (`/board`)
Two views, switched with a List / Board control at the top (decisions 017, 018). The user's choice is saved per device.
- **List** (the default on every screen size): one collapsible section per status, stacked vertically in the order above, each with a count. `REJECTED` and `GHOSTED` start collapsed. Status changes come from a select on each card (no drag).
- **Board** (kanban): one column per status, in the same order. Dragging a card to another column changes its status.

Both views:
- Card: company, role, source badge, days since applied, next action date (red if overdue).
- Cards sorted by `updated_at` desc within a status. No manual ordering.
- Status changes are optimistic and roll back with an error toast on failure.
- Click card → detail page. "Add application" button → create form.

### Create / edit application (`/applications/new`, `/applications/[id]/edit`)
| Field | Required | Validation |
|---|---|---|
| Company | Yes | 1–200 chars |
| Role | Yes | 1–200 chars |
| Status | Yes | default `WISHLIST` |
| Source | Yes | default `OTHER` |
| Job URL | No | valid http(s) URL |
| Applied date | No | not in the future (one day of slack for time zones) |
| Resume version | No | ≤ 100 chars |
| Next action date | No | date |
| Next action note | No | ≤ 300 chars; required if next action date set |
| Notes | No | ≤ 5000 chars |

- Delete from the edit page with a confirmation dialog (cascades).

### Detail page (`/applications/[id]`)
- Header: company, role, status (changeable select), source, applied date, resume version, job link.
- Next action: date + note, "Mark done" (clears both) and "Edit".
- Timeline: status events newest first, each with its date and time, e.g. "Applied → Interviewing".
- Interviews: list + add/edit/delete (round 1–20, type, date/time, notes ≤ 5000 chars).
- Contacts: list + add/edit/delete (name 1–200 chars, role ≤ 100, email, LinkedIn URL).
- Notes.

### Dashboard (`/dashboard`, default after sign-in)
- **Today view:** applications with a next action, grouped Overdue / Today / Next 7 days. Excludes `REJECTED` and `GHOSTED`. Each row has "Mark done". Each section shows 5 rows, then "Show all N"; Overdue starts collapsed when it has more than 10, so the stats stay reachable (decision 020).
- **Stats:** total, active, response rate, interview rate, offers, by-source bar chart, applications per week. Definitions in `docs/architecture.md`.
- Empty state when there are no applications.

### Settings (`/settings`)
Profile from Google (name, email, avatar), appearance (Light / Dark / System), sign out, delete account (type DELETE to confirm). Deleting an account is a soft delete: the user is marked deactivated, sessions are ended, and all data stays in the database but is no longer shown or accessible.

### General
Responsive (the list view is the default; the board view scrolls horizontally when it doesn't fit) · light/dark mode toggle · skeleton loading states · empty states · error toasts · keyboard-accessible (dnd-kit keyboard sensor on).

---

## Routes
| Route | Auth | Purpose |
|---|---|---|
| `/` | Public | Landing page (decision 015) |
| `/sign-in` | Public | Sign-in |
| `/privacy` | Public | Privacy policy (decision 025) |
| `/dashboard` | Required | Today view + stats |
| `/board` | Required | Vertical list view (default) or kanban |
| `/applications/new` | Required | Create |
| `/applications/[id]` | Required | Detail |
| `/applications/[id]/edit` | Required | Edit / delete |
| `/settings` | Required | Profile, sign out, delete account |

App shell: Mantine `AppShell`, sidebar (Dashboard, Board, Settings), header with color scheme toggle and avatar menu; burger menu on mobile.

## Server Actions
| Action | Effect |
|---|---|
| `createApplication` | Insert application + initial status event |
| `updateApplication` | Update fields; status changes go through `changeStatus` |
| `changeStatus` | Transaction: update status (+ `applied_at` rule) + insert event |
| `deleteApplication` | Delete (cascades) |
| `completeNextAction` | Clear `next_action_at` and `next_action_note` |
| `create/update/deleteInterview` | Interview CRUD |
| `create/update/deleteContact` | Contact CRUD |
| `deleteAccount` | Soft delete: set `user.deactivated_at`, end all sessions, sign out. No rows are removed |

---

## Milestones

**Current milestone: M9**

### M1 — Setup
- [x] Next.js + TypeScript (strict), ESLint, path aliases
- [x] Mantine installed; MantineProvider + ColorSchemeScript in root layout; notifications provider
- [x] Drizzle + Neon (`neon-serverless` driver), `drizzle.config.ts`
- [x] `.env.example`; npm scripts from `AGENTS.md`
- [x] Vitest and Playwright configured with one passing smoke test

### M2 — Auth
- [x] Better Auth server + client config with Google provider and Drizzle adapter; `deactivatedAt` as a user `additionalField`
- [x] Generate auth schema, run first migration
- [x] `/api/auth/[...all]` handler
- [x] Landing and sign-in pages; sign-out
- [x] `(app)` layout: session guard + AppShell with sidebar/header (guard is per page, see decision 013)

### M3 — Core data
- [x] App schema (`application`, `status_event`, `interview`, `contact`) + migration
- [x] Zod schemas in `lib/validation.ts`
- [x] `changeStatus` helper with unit tests (transaction, `applied_at` rule, same-status skip)
- [x] Create, list, edit, delete application (interim list on `/board` until M5)

### M4 — Detail page
- [x] Header with status select, next action block, timeline
- [x] Interviews CRUD
- [x] Contacts CRUD

### M5 — Board
- [x] Columns + cards
- [x] Drag and drop with dnd-kit (pointer + keyboard sensors)
- [x] Optimistic status change with rollback

### M6 — Dashboard
- [x] Today view (overdue / today / next 7 days, mark done)
- [x] Stats queries in `lib/stats.ts` with unit tests
- [x] Stat cards + charts (`@mantine/charts`)

### M7 — Polish
- [x] Empty and loading states everywhere
- [x] Mobile layout, dark mode toggle
- [x] Settings page (profile, sign out, delete account = deactivate)

### M8 — List view
- [x] List / Board switch on `/board` (Mantine `SegmentedControl`); choice saved per device in `localStorage`
- [x] Default view when nothing is saved: List on every screen size (decision 018)
- [x] List view: collapsible section per status with count, `REJECTED` and `GHOSTED` collapsed by default, empty state per section
- [x] Status select on list cards; change goes through `changeStatus()`, optimistic with rollback like the board
- [x] Unit tests for choosing the default view

### M9 — Tests & deploy
- [x] Playwright E2E: create → move on board → timeline shows events → mark next action done (test session, no real Google)
- [x] Deploy to Vercel; production env vars
- [x] Production Google redirect URI; consent screen stays in Testing (decision 024)

---

## Definition of done (MVP)
- [ ] Sign in with Google; users only see their own data
- [ ] Create, edit, delete applications
- [ ] Dragging a card changes status and logs an event
- [ ] List and board views; list is the default, and users can switch
- [ ] Detail page shows timeline, interviews, contacts
- [ ] Today view lists overdue, today and upcoming actions
- [ ] Dashboard shows all stats
- [ ] Works on mobile; light and dark mode
- [x] Unit tests and one E2E flow pass
- [x] Deployed on Vercel with production Google OAuth
