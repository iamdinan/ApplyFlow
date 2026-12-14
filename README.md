# ApplyFlow

A personal tracker for job and internship applications: list and kanban views, next actions and stats.

- **Board:** applications grouped by status (Wishlist → Applied → Assessment → Interviewing → Offer, plus Rejected and Ghosted). The default List view stacks one collapsible section per status, with a status select on each card; the Board view is a kanban where you drag a card to change its status. The choice is remembered per device.
- **Application detail:** status timeline, next action, interviews, contacts and notes.
- **Dashboard:** today's, overdue and upcoming next actions, plus response rate, interview rate and other stats.
- Google sign-in only. Each user sees only their own data.

## Stack
Next.js (App Router) + TypeScript · Neon Postgres + Drizzle ORM · Better Auth (Google) · Mantine · Zod · dnd-kit · Vitest + Playwright.

## Getting started
Requires Node.js 22 or later (the Neon WebSocket driver uses Node's global `WebSocket`).

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill it in:
   - `DATABASE_URL`: the **pooled** connection string of your Neon `dev` branch. Never point local development at `main` (production).
   - `BETTER_AUTH_SECRET`: generate one with `npx @better-auth/cli secret`.
   - `BETTER_AUTH_URL`: `http://localhost:3000` locally.
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: from a Google Cloud OAuth client with the redirect URI `http://localhost:3000/api/auth/callback/google`. See `docs/architecture.md` → Google Cloud setup.
3. Apply the database migrations:
   ```bash
   npx drizzle-kit migrate
   ```
4. Start the dev server and open http://localhost:3000:
   ```bash
   npm run dev
   ```

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generate route types and run `tsc --noEmit` |
| `npm run test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) |
| `npx drizzle-kit generate` | Create a migration from schema changes |
| `npx drizzle-kit migrate` | Apply migrations |

## End-to-end tests
1. In `.env`, set `TEST_DATABASE_URL` to the same string as `DATABASE_URL` (your `dev` branch). The tests delete only the users they create. Never use `main`.
2. Install the browser once:
   ```bash
   npx playwright install chromium
   ```
3. Run the tests. They build the app and serve it on port 3100; no Google sign-in is needed.
   ```bash
   npm run test:e2e
   ```

## CI
[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs type check, lint, build, unit tests and E2E as separate jobs, on pull requests to `main` and on pushes to `main`.

E2E needs one repository secret, the same string as `TEST_DATABASE_URL` in `.env`:
```bash
gh secret set TEST_DATABASE_URL
```

## Docs
- [`plan.md`](plan.md): features, routes, milestones and the current milestone.
- [`docs/architecture.md`](docs/architecture.md): data model, auth, environments, status rules and stats definitions.
- [`docs/decisions.md`](docs/decisions.md): why things are the way they are.
- [`AGENTS.md`](AGENTS.md): rules and conventions for working on the code (also read by coding agents).
