# MBM OSC

A university open-source contribution platform for MBM students — the GitHub of MBM campus. Share assignments, notes, projects, and skills. Built with passion by Studium devs.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/mbm-osc run dev` — run the frontend (port 23913)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `VITE_CLERK_PUBLISHABLE_KEY` — Clerk auth (auto-provisioned)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind v4 + shadcn/ui + wouter + Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: Clerk (Google + GitHub sign-in)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth)
- `lib/db/src/schema/` — Drizzle DB schemas (users, repos, stars, files, contributions, activity)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/mbm-osc/src/pages/` — Frontend pages
- `artifacts/mbm-osc/src/components/` — Shared UI components

## Product

- **Contribution graph** — GitHub-style heatmap showing daily contributions (indigo intensity by level 0–4)
- **Streaks** — Current and longest contribution streaks tracked per user
- **Leaderboard** — Gamified top contributors ranked by contributions (week/month/alltime)
- **Repo types** — assignment, note, project, skill (each with distinct color badges)
- **Auth** — Clerk-powered Google + GitHub sign-in

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- `getUserRepos` has no query params (removed to avoid Orval TypeScript collision with `GetUserReposParams`)
- Clerk proxy middleware must be mounted BEFORE body parsers in `app.ts`
- `@layer theme, base, clerk, components, utilities;` must be at the very top of `index.css` (before `@import 'tailwindcss'`) for Clerk themes to work in prod
- `tailwindcss({ optimize: false })` is required in `vite.config.ts` so Clerk's nested `@layer` imports don't break in prod builds

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Clerk dev keys show a console warning ("loaded with development keys") — this is expected and not an error
