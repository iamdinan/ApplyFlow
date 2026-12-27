# architecture.md

## System overview
```
Browser ──► Next.js (Vercel)
             ├── Server Components ── read ──► Drizzle ──► Neon Postgres
             ├── Server Actions ───── write ─► Drizzle ──► Neon Postgres
             └── /api/auth/[...all] ── Better Auth ──► Google OAuth
```
- **Reads:** Server Components query Drizzle directly, always scoped to the session user.
- **Writes:** Server Actions: session → Zod parse → ownership check → write → `revalidatePath`.
- **Client components:** Mantine interactive UI, forms, the dnd-kit board and the list view. They call Server Actions; they never touch the DB.

---

## Environments (Neon branches)
One Neon project with a branch for production and one for everything else. Each environment sets `DATABASE_URL` to its branch's **pooled** connection string. See decisions 011 and 022.

| Branch | Parent | Used by | Notes |
|---|---|---|---|
| `main` | — | Production (Vercel) | Real data. Schema changes only via committed migrations on deploy. |
| `dev` | `main` | Local development and E2E tests, including CI | Can be reset from `main` at any time. |

E2E tests read `TEST_DATABASE_URL` (in `.env` locally, a repository secret in CI), set to the `dev` string. Each run applies pending migrations, then adds and deletes its own user (decisions 021, 022).

### Migration flow
1. Change `db/schema/*` → `npx drizzle-kit generate` → commit the SQL in `drizzle/` with the schema change.
2. `npx drizzle-kit migrate` against `dev`; verify locally.
3. Before merging into `main`, apply the same committed migrations to the `main` branch (see Deployment).
4. Never run `drizzle-kit push` against `main`.

## Deployment (Vercel)
- Production is https://apply-flow-murex.vercel.app, deployed from `main`.
- Set `DATABASE_URL` (the `main` branch, pooled), `BETTER_AUTH_SECRET` (not the local one), `BETTER_AUTH_URL` (the address above, no trailing slash), `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` for Production only. `TEST_DATABASE_URL` is not used.
- Pull requests get a Preview build, which fails without its own variables: set `DATABASE_URL` (the `dev` branch, never `main`) and a separate `BETTER_AUTH_SECRET` for Preview. Google sign-in doesn't work on previews, because their addresses aren't registered as redirect URIs.
- Migrations are not applied by the deploy. Before merging a schema change into `main`, run them against the `main` branch (PowerShell):
  ```powershell
  $env:DATABASE_URL = Read-Host "Paste the main branch pooled string"; npx drizzle-kit migrate; Remove-Item Env:DATABASE_URL
  ```
- `SITE_URL` in `lib/site.ts` holds the same address for canonical links, the sitemap and social previews. If the domain changes, change both.
- Web Analytics has to be enabled once in the Vercel dashboard (project → Analytics), followed by a new deploy (decision 026).
- The function region should be Singapore (`sin1`), next to the database.

---

## Authentication
- Better Auth with `socialProviders.google` only. Drizzle adapter, `provider: "pg"`.
- Better Auth owns `user`, `session`, `account` (holds the Google link) and `verification`. Generated with the Better Auth CLI into `db/schema/auth.ts`; the app doesn't modify these tables directly.
- `(app)/layout.tsx` renders the AppShell and always renders `{children}`. Every `(app)` page calls `requireUser()` (`lib/session.ts`) inside a `<Suspense>` boundary; it redirects to `/sign-in` if the session is missing **or if the user is deactivated**. Server Actions check the session themselves. See decision 013.

### Account deactivation (soft delete)
- Better Auth's `user` gets one extra column, `deactivated_at` (`timestamp` holding UTC like the other Better Auth columns, decision 012; null = active), added via the `user.additionalFields` option (`deactivatedAt`) and generated into `db/schema/auth.ts` by the CLI, never hand-edited.
- `deleteAccount` sets `deactivated_at = now()` and deletes the user's `session` rows. Nothing else is written or removed.
- All of the user's data (`application`, `status_event`, `interview`, `contact`) stays in place. It is hidden because every query is scoped to the session user and a deactivated user cannot hold a session; no per-row flag is needed.
- Sign-in is rejected for a deactivated user (a Better Auth `databaseHooks.session.create.before` hook returns false). There is no reactivation flow in this version.
- Permanent erasure is offered on request (`/privacy`, decision 025) and done by hand: delete the person's `user` row, and the database cascades remove the rest.

### Google Cloud setup
1. Google Cloud Console → new project → OAuth consent screen (scopes: email, profile).
2. Create OAuth client ID, type "Web application".
3. Redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<production-domain>/api/auth/callback/google`
4. Put the client ID and secret into env vars.
5. The consent screen stays in **Testing** (decision 024). Because the app requests only name, email and profile, the test-user list doesn't limit who can sign in.

---

## Data model

### Entities
```
user  (Better Auth)
 └── application          one per job
      ├── status_event    one per status change (history)
      ├── interview       one per round
      └── contact         people linked to the application
```

### Enums
```
application_status: WISHLIST | APPLIED | ASSESSMENT | INTERVIEWING | OFFER | REJECTED | GHOSTED
application_source: LINKEDIN | REFERRAL | CAREERS_PAGE | CAMPUS | OTHER
interview_type:     PHONE_SCREEN | TECHNICAL | BEHAVIORAL | HR | ONSITE | OTHER
```

### Conventions
IDs: `text`, `crypto.randomUUID()` (Better Auth is configured with the same generator). Timestamps: `timestamptz`, UTC. Exception: Better Auth tables use generated `timestamp` columns holding UTC (decision 012).

### `application`
| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| id | text | no | | PK |
| user_id | text | no | | FK → `user.id`, cascade |
| company | text | no | | |
| role | text | no | | |
| status | application_status | no | `WISHLIST` | current status only |
| source | application_source | no | `OTHER` | |
| job_url | text | yes | | |
| applied_at | timestamptz | yes | | |
| resume_version | text | yes | | |
| next_action_at | timestamptz | yes | | drives Today view |
| next_action_note | text | yes | | |
| notes | text | yes | | |
| created_at | timestamptz | no | now() | |
| updated_at | timestamptz | no | now() | set on every write |

Indexes: `(user_id, status)`, `(user_id, next_action_at)`.

### `status_event`
| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| id | text | no | | PK |
| application_id | text | no | | FK → `application.id`, cascade |
| from_status | application_status | yes | | null for the creation event |
| to_status | application_status | no | | |
| created_at | timestamptz | no | now() | |

Index: `(application_id, created_at)`.

### `interview`
| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| id | text | no | | PK |
| application_id | text | no | | FK → `application.id`, cascade |
| round | integer | no | | 1, 2, 3… |
| type | interview_type | no | `OTHER` | |
| scheduled_at | timestamptz | yes | | |
| notes | text | yes | | |
| created_at | timestamptz | no | now() | |

Index: `(application_id)`.

### `contact`
| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| id | text | no | | PK |
| application_id | text | no | | FK → `application.id`, cascade |
| name | text | no | | |
| role | text | yes | | e.g. "Recruiter" |
| email | text | yes | | |
| linkedin | text | yes | | URL |
| created_at | timestamptz | no | now() | |

Index: `(application_id)`.

### Relationships
- `user` 1 → many `application` (cascade exists at the DB level, but the app never hard-deletes a user; deleting an account only sets `deactivated_at`)
- `application` 1 → many `status_event`, `interview`, `contact` (delete application → delete children)

### Status rules (`changeStatus`, `lib/status.ts`)
1. Runs in one transaction: update `application.status` + `updated_at`, insert `status_event`.
2. If `to_status` equals the current status, do nothing.
3. If `to_status = APPLIED` and `applied_at` is null, set `applied_at = now()`.
4. `createApplication` inserts the application and an initial event with `from_status = null` in one transaction. Like rule 3, an application created as `APPLIED` without an applied date gets `applied_at = now()`.
5. `updateApplication` updates the other fields and then calls `changeStatus` in the same transaction.
6. Requires the `neon-serverless` driver (WebSocket Pool); `neon-http` cannot run interactive transactions.

### Worked example
1. Save a WSO2 internship → `application` (`WISHLIST`) + event (null → `WISHLIST`).
2. Apply → status `APPLIED`, `applied_at` set + event (`WISHLIST` → `APPLIED`).
3. Recruiter emails → `contact` row; next action "Reply by Dec 8".
4. Technical round booked → `INTERVIEWING` + event + `interview` (round 1, `TECHNICAL`).
5. Stats count it as responded and interviewed, based on its events.

---

## Stats definitions
All scoped to the current user. "Ever reached X" = has a `status_event` with `to_status = X`, regardless of current status.

| Metric | Definition |
|---|---|
| Total applications | Ever reached `APPLIED`, or `applied_at` is set |
| Active | Current status in `APPLIED`, `ASSESSMENT`, `INTERVIEWING` |
| Response rate | Of total, ever reached `ASSESSMENT`, `INTERVIEWING`, `OFFER` or `REJECTED` |
| Interview rate | Of total, ever reached `INTERVIEWING` |
| Offers | Ever reached `OFFER` |
| By source | Total and response rate grouped by `source` |
| Over time | Count of `applied_at` per week (Monday start, local time) for the last 12 weeks |

Rates show "—" when total is 0. Logic lives in `lib/stats.ts` and is unit tested.

## Today view query
Applications where `next_action_at` is not null, status not in (`REJECTED`, `GHOSTED`), and `next_action_at` ≤ end of today + 7 days (user's local time). Grouped Overdue / Today / Next 7 days.

The server doesn't know the user's time zone, so it fetches up to now + 9 days (`todayQueryUpperBound`) and the browser does the exact cut-off and grouping (`groupNextActions`). Both live in `lib/today.ts` and are unit tested.

Display limits (decision 020): each section shows its first 5 rows (`TODAY_PREVIEW_ROWS`) with a "Show all N" toggle, and Overdue starts collapsed when it holds more than 10 (`OVERDUE_COLLAPSE_AT`), so the stats below stay reachable however many actions pile up. The query itself is not limited; the counts always show the full totals. "Show less" scrolls the page by the height it removes, so the button stays where it was clicked instead of jumping out of view.

---

## Non-functional
- Responsive; `/board` has a List / Board switch (decisions 017, 018). With no saved choice it shows the list on every screen size; a click saves the choice per device in `localStorage` (`applyflow:board-view`). Until the browser has read it, the view area shows a list-shaped skeleton. The board scrolls horizontally when its columns don't fit. Both views share one set of optimistic moves (`components/board/use-card-moves.ts`), so a pending change survives switching views.
- Light/dark mode via Mantine color scheme.
- Skeleton loading states, empty states, error notifications.
- Keyboard accessible; dnd-kit keyboard sensor enabled.
- Dates stored UTC, displayed in local time.

## Testing
- **Unit (Vitest, `tests/unit/`):** Zod schemas, `changeStatus` rules, stats calculations, board grouping, optimistic moves and the default view choice (`lib/board.ts`), Today view grouping and section limits (`lib/today.ts`).
- **E2E (Playwright, `tests/e2e/`):** `npm run test:e2e` builds the app and serves it on port 3100, so it can run beside `npm run dev`.
  - Signed out: landing page (hero, links to sign-in), protected pages redirect to `/sign-in`, the sign-in page shows OAuth errors, the auth API responds.
  - Signed in (`*.signed-in.spec.ts`): create an application → drag it on the board → the timeline shows both events → mark the next action done. `auth.setup.ts` stands in for Google: it seeds a user and session in the `TEST_DATABASE_URL` database and sets the signed session cookie; `auth.teardown.ts` deletes the user.
  - Without `TEST_DATABASE_URL` the setup fails and the signed-in tests don't run; the signed-out tests still do.
- **CI (GitHub Actions, `.github/workflows/ci.yml`):** type check, lint, build, unit tests and E2E as separate jobs, on pull requests to `main` and pushes to `main` (decision 023).
