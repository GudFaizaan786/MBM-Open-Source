# MBM OSC — Open Source Campus

> The GitHub of MBM Engineering College. Share assignments, notes, projects, and skills. Built with passion by Studium Devs.

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)

---

## What is MBM OSC?

MBM OSC is a university open-source contribution platform built specifically for MBM Engineering College students. Think of it as GitHub — but for campus knowledge sharing:

- 📁 **Repositories** — upload assignments, notes, projects, and skill resources
- ⭐ **Stars** — appreciate useful repos; get notified when yours get starred
- 👥 **Study Groups** — collaborate with classmates by subject or branch
- 📊 **Contribution Graph** — GitHub-style heatmap of your daily contributions
- 🔥 **Streaks** — track your current and longest contribution streaks
- 🏆 **Leaderboard** — gamified ranking of top contributors this week/month/all-time
- 🃏 **Shareable Card** — download a PNG card of your contribution stats to share
- 🔔 **Notifications** — get notified when someone stars your repo or joins your group

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite + Tailwind CSS v4 + shadcn/ui + wouter + Framer Motion |
| API | Express 5 + Zod validation |
| Database | PostgreSQL + Drizzle ORM |
| Auth | Clerk (Google + GitHub sign-in) |
| API Contract | OpenAPI 3.1 + Orval codegen |
| Build | esbuild (CJS server bundle) |
| Monorepo | pnpm workspaces + TypeScript project references |

---

## Project Structure

```
mbm-osc/
├── artifacts/
│   ├── api-server/          # Express 5 REST API (port 8080)
│   │   └── src/routes/      # Route handlers (repos, users, groups, reactions…)
│   └── mbm-osc/             # React + Vite frontend (port 23913)
│       └── src/
│           ├── pages/       # Route-level pages
│           ├── components/  # Shared UI components
│           └── hooks/       # Custom React hooks
├── lib/
│   ├── api-spec/            # OpenAPI 3.1 spec (source of truth)
│   ├── api-client-react/    # Orval-generated React Query hooks + Axios client
│   ├── zod-schemas/         # Orval-generated Zod schemas
│   └── db/                  # Drizzle schema + migration config
└── scripts/                 # Utility scripts
```

---

## Getting Started

### Prerequisites

- Node.js 24+
- pnpm 9+
- PostgreSQL database

### Setup

```bash
# Install dependencies
pnpm install

# Set required environment variables (copy and fill in)
cp .env.example .env

# Push DB schema (dev only)
pnpm --filter @workspace/db run push

# Start the API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Start the frontend (port 23913)
pnpm --filter @workspace/mbm-osc run dev
```

### Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `CLERK_PUBLISHABLE_KEY` | ✅ | Clerk publishable key |
| `CLERK_SECRET_KEY` | ✅ | Clerk secret key |
| `VITE_CLERK_PUBLISHABLE_KEY` | ✅ | Clerk publishable key (frontend) |
| `SESSION_SECRET` | ✅ | Express session secret |

---

## Development Workflow

```bash
# Full typecheck across all packages
pnpm run typecheck

# Regenerate API hooks from OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Build all packages
pnpm run build

# Push DB schema changes (dev)
pnpm --filter @workspace/db run push
```

---

## Repository Types

| Type | Color | Description |
|------|-------|-------------|
| `assignment` | Blue | Course assignments and homework |
| `note` | Green | Lecture notes and summaries |
| `project` | Purple | Full projects and lab work |
| `skill` | Orange | Tutorials, tools, and skill resources |

---

## API Reference

The full API contract lives in `lib/api-spec/openapi.yaml`. Key endpoints:

```
GET    /api/repos              — List public repositories (search, type, subject filters)
POST   /api/repos              — Create a repository
GET    /api/repos/:id          — Get a repository with star status
POST   /api/repos/:id/star     — Star a repository
DELETE /api/repos/:id/star     — Unstar a repository
GET    /api/users/:username    — Get user profile
GET    /api/users/:username/repos — Get user's repositories
GET    /api/users/:username/contributions — Get contribution data (heatmap)
GET    /api/users/me           — Get current user
PATCH  /api/users/me           — Update profile
GET    /api/notifications      — Get notifications (unreadOnly param)
PATCH  /api/notifications/:id/read — Mark notification as read
GET    /api/groups             — List study groups
POST   /api/groups             — Create a study group
POST   /api/groups/:id/join    — Join a group
```

---

## Deployment

### Replit (Recommended — Full Stack)

Both the frontend and API are configured for Replit Deploy. The shared reverse proxy routes `/api/*` to the Express server and `/` to the Vite app.

Click **Deploy** in Replit to publish both services together.

### GitHub Pages (Frontend Only)

The `.github/workflows/deploy.yml` workflow builds the static frontend and deploys it to GitHub Pages on every push to `main`.

**Required GitHub Secrets:**
- `VITE_CLERK_PUBLISHABLE_KEY` — Clerk production publishable key

**Note:** GitHub Pages hosts only the static frontend. You must deploy the API separately (Replit Deploy, Railway, Fly.io, etc.) and configure CORS accordingly.

---

## Contributing

This project is built for and by MBM students. Contributions are welcome!

1. Fork the repo
2. Create a feature branch: `git checkout -b feat/your-feature`
3. Make your changes (keep TypeScript strict, no `console.log` in server code)
4. Run `pnpm run typecheck` to verify everything compiles
5. Open a pull request

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

*Built with ❤️ for MBM Engineering College by Studium Devs*
