# ApplyFlow

A personal tracker for job and internship applications: where each one stands, what to do next, and which sources get replies.

- **Board:** a list or kanban view of every status, from Wishlist to Offer.
- **Detail:** status timeline, next action, interviews, contacts and notes.
- **Dashboard:** what's overdue or due soon, plus response and interview rates.
- **Private:** Google sign-in only; each user sees only their own data.

**Stack:** Next.js · TypeScript · Neon Postgres + Drizzle · Better Auth · Mantine · Vitest + Playwright

## Getting started
Requires Node.js 22+.

```bash
npm install
cp .env.example .env     # then fill it in (see below)
npx drizzle-kit migrate
npm run dev              # http://localhost:3000
```

Set these in `.env`:
- `DATABASE_URL`: pooled connection string of your Neon **dev** branch, never production.
- `BETTER_AUTH_SECRET`: generate with `npx @better-auth/cli secret`.
- `BETTER_AUTH_URL`: `http://localhost:3000`.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`: see [Google Cloud setup](docs/architecture.md#google-cloud-setup).
- `TEST_DATABASE_URL`: end-to-end tests only; use the same dev branch as `DATABASE_URL`.

## Scripts
`npm run lint` · `typecheck` · `test` (unit) · `build`

For end-to-end tests, run `npx playwright install chromium` once, then `npm run test:e2e`. CI runs every check on pull requests to `main`; it needs a `TEST_DATABASE_URL` repository secret.

## Docs
[`plan.md`](plan.md) (features and milestones) · [`docs/architecture.md`](docs/architecture.md) · [`docs/decisions.md`](docs/decisions.md) · [`AGENTS.md`](AGENTS.md) (code conventions)
