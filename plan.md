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
- One column per status, in the order above.
- Card: company, role, source badge, days since applied, next action date (red if overdue).
- Drag to another column → changes status. Optimistic UI; roll back with an error toast on failure.
- Cards sorted by `updated_at` desc within a column. No manual ordering.
- Click card → detail page. "Add application" button → create form.

### Create / edit application (`/applications/new`, `/applications/[id]/edit`)
| Field | Required | Validation |
|---|---|---|
| Company | Yes | 1–200 chars |
| Role | Yes | 1–200 chars |
| Status | Yes | default `WISHLIST` |
| Source | Yes | default `OTHER` |
| Job URL | No | valid URL |
| Applied date | No | not in the future |
| Resume version | No | ≤ 100 chars |
| Next action date | No | date |
| Next action note | No | ≤ 300 chars; required if next action date set |
| Notes | No | ≤ 5000 chars |

- Delete from the edit page with a confirmation dialog (cascades).

### Detail page (`/applications/[id]`)
- Header: company, role, status (changeable select), source, job link, applied date.
- Next action: date + note, "Mark done" (clears both) and "Edit".
- Timeline: status events newest first, e.g. "Applied → Interviewing · 5 Dec 2026".
- Interviews: list + add/edit/delete (round, type, date/time, notes).
- Contacts: list + add/edit/delete (name, role, email, LinkedIn).
- Notes.

### Dashboard (`/dashboard`, default after sign-in)
- **Today view:** applications with a next action, grouped Overdue / Today / Next 7 days. Excludes `REJECTED` and `GHOSTED`. Each row has "Mark done".
- **Stats:** total, active, response rate, interview rate, offers, by-source bar chart, applications per week. Definitions in `docs/architecture.md`.
- Empty state when there are no applications.

### Settings (`/settings`)
Profile from Google (name, email, avatar), sign out, delete account (with confirmation). Deleting an account is a soft delete: the user is marked deactivated, sessions are ended, and all data stays in the database but is no longer shown or accessible.

### General
Responsive (board scrolls horizontally on mobile) · light/dark mode toggle · skeleton loading states · empty states · error toasts · keyboard-accessible (dnd-kit keyboard sensor on).

---

## Routes
| Route | Auth | Purpose |
|---|---|---|
| `/` | Public | Landing + "Sign in with Google" |
| `/sign-in` | Public | Sign-in |
| `/dashboard` | Required | Today view + stats |
| `/board` | Required | Kanban |
| `/applications/new` | Required | Create |
| `/applications/[id]` | Required | Detail |
| `/applications/[id]/edit` | Required | Edit / delete |
| `/settings` | Required | Profile, sign out, delete account |

App shell: Mantine `AppShell`, sidebar (Dashboard, Board, Settings), header with avatar menu; burger menu on mobile.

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

**Current milestone: M3** (code done; awaiting in-app check)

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
- [ ] Header with status select, next action block, timeline
- [ ] Interviews CRUD
- [ ] Contacts CRUD

### M5 — Board
- [ ] Columns + cards
- [ ] Drag and drop with dnd-kit (pointer + keyboard sensors)
- [ ] Optimistic status change with rollback

### M6 — Dashboard
- [ ] Today view (overdue / today / next 7 days, mark done)
- [ ] Stats queries in `lib/stats.ts` with unit tests
- [ ] Stat cards + charts (`@mantine/charts`)

### M7 — Polish
- [ ] Empty and loading states everywhere
- [ ] Mobile layout, dark mode toggle
- [ ] Settings page (profile, sign out, delete account = deactivate)

### M8 — Tests & deploy
- [ ] Playwright E2E: create → move on board → timeline shows events → mark next action done (test session, no real Google)
- [ ] Deploy to Vercel; production env vars
- [ ] Production Google redirect URI; publish consent screen

---

## Definition of done (MVP)
- [ ] Sign in with Google; users only see their own data
- [ ] Create, edit, delete applications
- [ ] Dragging a card changes status and logs an event
- [ ] Detail page shows timeline, interviews, contacts
- [ ] Today view lists overdue, today and upcoming actions
- [ ] Dashboard shows all stats
- [ ] Works on mobile; light and dark mode
- [ ] Unit tests and one E2E flow pass
- [ ] Deployed on Vercel with production Google OAuth
