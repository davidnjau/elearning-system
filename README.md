# CENTOP Academy

A practical, sustainability-focused e-learning platform for Africa (Agriculture, Sustainability, Business skills). See `CENTOP Academy — Complete Build Prompt.md` for the full product/technical spec; see `CLAUDE.md` for a condensed orientation.

## Status

Well past the Phase 1 skeleton now. Built and live on a testing VPS:

- **Learner-facing**: auth (email/password, optional phone at sign-up), course catalogue, checkout, course player (gated lessons, quizzes, certificates), dashboard.
- **Instructor-facing**: course builder/studio, approvals inbox, earnings/agreement view.
- **Admin**: instructor onboarding + commission terms, partners, **all learners** (view, suspend/reactivate), **all courses** (publish/archive/feature) — see `/admin` for the hub linking every section.
- **WhatsApp**: a self-hosted gateway (WAHA, `NOWEB` engine) learners can link to get reminders and course updates, and admins can broadcast new offers through. Admin manages the link itself (set the number, scan the QR, restart if it drops) from `/link-whatsapp`.
- **Deployed**: live on a Namecheap VPS, reachable today at `http://159.198.66.56` while DNS for `centop.centafrique.com` is still pointed at a previous site — see "Deploying" below.

Still outstanding: the file-gateway app (private storage streaming proxy), real certificate PDFs, and the settlement/payout engine.

## Stack

pnpm workspaces + Turborepo, TypeScript strict.

- `apps/web` — TanStack Start (React 19, Vite, SSR), Tailwind v4 + shadcn/ui. Rendering layer only — every API call goes through this app's own server, the browser never calls `apps/api` directly.
- `apps/api` — NestJS 11 + Fastify, Prisma, Zod (nestjs-zod), Swagger, Pino. Controller → service → repository → domain layering.
- `apps/worker` — NestJS standalone app, BullMQ (WhatsApp sends, heartbeat) + cron (inactivity nudges).
- `packages/contracts` — Zod schemas + orval-generated API client, shared by web and api.
- `packages/db` — Prisma schema, migrations, seed.
- `packages/ui` — shared design-system components and styles.
- `packages/config` — shared ESLint/TypeScript/Prettier/Vitest presets.
- `apps/file-gateway` (not yet scaffolded) — dedicated auth'd streaming proxy for private files, lands with the storage/course-player hardening work.

Self-hosted infra, no AWS/Cloudflare R2 dependency: PostgreSQL, Redis, Meilisearch, SeaweedFS (S3-compatible storage), ClamAV (upload scanning), Mailpit (dev email capture), WAHA (WhatsApp gateway), Caddy (reverse proxy + automatic HTTPS in production).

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
docker compose up -d postgres redis meilisearch seaweedfs clamav mailpit waha
pnpm --filter @centop/db db:generate
pnpm --filter @centop/db db:migrate
pnpm --filter @centop/db db:seed
pnpm dev
```

- Web: http://localhost:3000
- API: http://localhost:3001 (Swagger docs at `/api/docs`)

`docker-compose.override.yml` auto-loads alongside the base file and publishes all the dev-convenience ports (Postgres, Redis, Meilisearch, etc.) — it's what makes `localhost:5435` etc. reachable above. On Apple Silicon, also set `WAHA_IMAGE=devlikeapro/waha:arm` in `.env`.

It also runs a local-only pgAdmin at http://localhost:5050 (default login `admin@centop.dev` / `centop-dev-2026`, override via `PGADMIN_DEFAULT_EMAIL`/`PGADMIN_DEFAULT_PASSWORD` in `.env`) — add a server with host `postgres`, port `5432`, and the `POSTGRES_USER`/`POSTGRES_PASSWORD`/`POSTGRES_DB` values from `.env`. Exists only in this override file; there's no pgAdmin in `docker-compose.prod.yml`, so nothing changes about what's reachable on the VPS.

### Full-stack smoke test

Everything — infra and apps — in containers:

```bash
docker compose up --build
```

## Deploying

### Automatic (GitHub Actions)

`.github/workflows/ci.yml`'s `docker-build`/`deploy` jobs run on every push to `main`: build & push `api`/`worker`/`web` images to GHCR, then SSH into the VPS, regenerate `/opt/centop/.env` from the `PROD_ENV_FILE` secret, and `pull` + `up -d` + `prisma migrate deploy`. No build happens on the VPS itself. Needs four repo secrets already configured: `VPS_HOST`, `VPS_USER`, `DEPLOY_SSH_KEY` (a dedicated deploy-only key, separate from any key used for interactive access), and `PROD_ENV_FILE`.

### Production secrets (`PROD_ENV_FILE`)

The VPS's `.env` is no longer a hand-edited file that only exists on the server — it's regenerated on every deploy from the `PROD_ENV_FILE` GitHub Actions secret, which holds the entire file's contents as one blob (same format as `.env.example`, just with real values). To rotate or add a value:

1. Update the value locally (or have someone with VPS access `cat /opt/centop/.env` to get the current full contents).
2. `gh secret set PROD_ENV_FILE --repo davidnjau/elearning-system` and paste/pipe in the complete, updated file — it's all-or-nothing, not a per-variable diff.
3. Push to `main` (or re-run the `deploy` job) to roll it out.

The deploy step writes to a `.new` path first and only swaps it into place once confirmed non-empty, keeping the previous file as `.env.bak` — a bad secret value can't silently wipe out a working `.env`.

### First-time server setup

`deploy/bootstrap-server.sh` captures everything a fresh Ubuntu/Debian VPS needs — Docker install, firewall (22/80/443 only), repo clone. Run it once on a new box, then set the `PROD_ENV_FILE` secret (see above) so the first deploy can write `/opt/centop/.env`, and point your domain's DNS at the server.

### Manual deploy (fallback, or a from-scratch box before CI/CD is wired up)

```bash
cd /opt/centop   # or wherever the repo is cloned on the server
git pull origin main
docker compose -f docker-compose.yml -f docker-compose.prod.yml build   # only needed if not using GHCR images
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
docker compose -f docker-compose.yml -f docker-compose.prod.yml \
  exec -w /repo/packages/db api npx prisma migrate deploy
```

### Compose file layering

- `docker-compose.yml` — base. Every service, no ports published (safe to run on a public box as-is).
- `docker-compose.override.yml` — auto-loaded locally, adds back every dev-convenience port.
- `docker-compose.prod.yml` — explicit `-f`, adds Caddy (the only publicly reachable service — automatic HTTPS from the `Caddyfile`) and points `api`/`worker`/`web` at their GHCR images instead of a local build.

## Monitoring

[Uptime Kuma](https://github.com/louislam/uptime-kuma) runs as a `docker-compose.prod.yml` service, bound to the VPS's loopback interface only (`127.0.0.1:3101`) — deliberately not routed through Caddy or given a DNS record, so the dashboard is unreachable from the public internet. Reach it over an SSH tunnel:

```bash
ssh -i ~/.ssh/centop_vps -L 3101:localhost:3101 root@159.198.66.56
```

then open `http://localhost:3101`. First run asks you to create the admin account — do that yourself rather than sharing the password. Suggested monitors to add once you're in:

- HTTP(s) check on `https://centop.centafrique.com` (the one thing learners actually hit)
- TCP checks on the VPS itself for `postgres`, `redis`, and `waha` (catches a crashed container even when the public site still loads from cache/another path)

Add your own SMTP credentials under Settings → Notifications to get downtime alerts by email — Kuma doesn't ship with a WhatsApp notifier, so email is the supported channel here. This covers uptime/latency only; it does not capture application exceptions (that would be a separate tool like Sentry, not yet wired in — see `.env.example`).

## Common commands

| Command                                      | What it does                                                             |
| -------------------------------------------- | ------------------------------------------------------------------------ |
| `pnpm lint`                                  | Lint every workspace (flat ESLint configs from `packages/config`)        |
| `pnpm typecheck`                             | Typecheck every workspace                                                |
| `pnpm test`                                  | Run Vitest across every workspace                                        |
| `pnpm build`                                 | Build every workspace                                                    |
| `pnpm --filter <name> <script>`              | Run a script in one workspace, e.g. `pnpm --filter @centop/api test:e2e` |
| `pnpm --filter @centop/db db:studio`         | Open Prisma Studio                                                       |
| `pnpm --filter @centop/db db:migrate`        | Interactive migration (dev only)                                         |
| `pnpm --filter @centop/db db:migrate:deploy` | Non-interactive migration apply (what prod/CI uses)                      |
| `pnpm --filter @centop/contracts generate`   | Regenerate the orval API client (needs `apps/api` running)               |

## WhatsApp

Self-hosted via [WAHA](https://waha.devlike.pro) (`NOWEB` engine — no embedded browser, talks to WhatsApp's protocol directly), not Meta's official Business Cloud API. Two unrelated things both get called "linking":

1. **The app ↔ WhatsApp** (admin, once): set the dedicated number and scan a QR at `/link-whatsapp`. This is what lets the app send/receive at all.
2. **A learner ↔ their account** (self-serve, per learner): either provided at sign-up (taken as-entered, unverified), or linked later from `/account` via a short-lived code sent back as a WhatsApp message — proves both "signed in on the web" and "this phone sent that code," since WhatsApp alone only proves the latter.

Every outbound send goes through one durable queue (`WhatsAppSend` → BullMQ → `apps/worker`'s `outbound.processor.ts`) — nothing else is allowed to call WAHA directly for sending. Keeps sends paced, capped, and auditable regardless of how many features end up sending messages.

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

Postgres/redis ports are shifted from their 5432/6379 defaults to avoid clashing with other local projects. These are only published locally, via `docker-compose.override.yml` — see "Compose file layering" above.

## Git hooks

Husky runs `lint-staged` (ESLint + Prettier on staged files) on `pre-commit` and `commitlint` on `commit-msg`. Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org/) (`type(scope): subject`).
