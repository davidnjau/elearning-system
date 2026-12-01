# CENTOP Academy

A practical, sustainability-focused e-learning platform for Africa (Agriculture, Sustainability, Business skills). See `CENTOP Academy — Complete Build Prompt.md` for the full product/technical spec; see `CLAUDE.md` for a condensed orientation.

Status: Phase 1 skeleton — monorepo tooling, CI, Docker Compose, and a health-check vertical slice (web → API → Postgres, worker → Redis) are wired and verified. The pixel-matched UI, real seed data, and caching logic are still outstanding.

## Stack

pnpm workspaces + Turborepo, TypeScript strict.

- `apps/web` — TanStack Start (React 19, Vite, SSR), Tailwind v4 + shadcn/ui.
- `apps/api` — NestJS 11 + Fastify, Prisma, Zod (nestjs-zod), Swagger, Pino.
- `apps/worker` — NestJS standalone app, BullMQ.
- `packages/contracts` — Zod schemas + orval-generated API client.
- `packages/db` — Prisma schema, migrations, seed.
- `packages/ui` — shared design-system components.
- `packages/config` — shared ESLint/TypeScript/Prettier/Vitest presets.
- `apps/file-gateway` (not yet scaffolded) — dedicated auth'd streaming proxy for private files, lands with the storage/course-player work.

File storage is self-hosted (SeaweedFS in production, Garage as a supported alternative) behind one `StoragePort` interface — no AWS/Cloudflare R2. Local dev runs a single-container SeaweedFS plus ClamAV for upload scanning.

## Prerequisites

- Node.js 24 (see `.nvmrc`)
- pnpm 10 (`corepack enable` picks up the pinned version from `package.json#packageManager`)
- Docker + Docker Compose

## Getting started

```bash
cp .env.example .env
pnpm install
```

### Day-to-day dev (fast HMR)

Bring up infra in containers, run the apps on the host:

```bash
docker compose up -d postgres redis meilisearch seaweedfs clamav mailpit
pnpm --filter @centop/db db:generate
pnpm --filter @centop/db db:migrate
pnpm --filter @centop/db db:seed
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:3001 (Swagger docs at `/api/docs`)

### Full-stack smoke test

Everything — infra and apps — in containers:

```bash
docker compose up --build
```

## Common commands

| Command                                    | What it does                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------ |
| `pnpm lint`                                | Lint every workspace (flat ESLint configs from `packages/config`)        |
| `pnpm typecheck`                           | Typecheck every workspace                                                |
| `pnpm test`                                | Run Vitest across every workspace                                        |
| `pnpm build`                               | Build every workspace                                                    |
| `pnpm --filter <name> <script>`            | Run a script in one workspace, e.g. `pnpm --filter @centop/api test:e2e` |
| `pnpm --filter @centop/db db:studio`       | Open Prisma Studio                                                       |
| `pnpm --filter @centop/contracts generate` | Regenerate the orval API client (needs `apps/api` running)               |

## Ports

| Service                | Port |
| ---------------------- | ---- |
| web                    | 3000 |
| api                    | 3001 |
| postgres               | 5435 |
| redis                  | 6380 |
| meilisearch            | 7700 |
| seaweedfs (S3 gateway) | 8333 |
| seaweedfs (master)     | 9333 |
| clamav                 | 3310 |
| mailpit UI             | 8026 |

Postgres/redis ports are shifted from their 5432/6379 defaults to avoid clashing with other local projects — see `docker-compose.yml`.

## Git hooks

Husky runs `lint-staged` (ESLint + Prettier on staged files) on `pre-commit` and `commitlint` on `commit-msg`. Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/) (`type(scope): subject`).
