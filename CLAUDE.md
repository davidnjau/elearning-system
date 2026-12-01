# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## State of this repository

The root of the repo is still `CENTOP Academy — Teardown & Build Prompt.md`, which is both:

1. A teardown of an existing Lovable-generated prototype (front-end only, no backend/auth/payments/persistence — every piece of data is hard-coded and resets on refresh).
2. A full build spec (the fenced ```markdown block at "The build prompt") for rebuilding that prototype into a production system, to be executed in 9 ordered phases (section 12 of the doc).

**Before doing any implementation work in this repo, read the full spec document first** — it is the source of truth for data model, API shape, caching rules, security requirements, and phase ordering. Do not re-derive architecture decisions that are already specified there.

Phase 1's **skeleton slice** is scaffolded: tooling, CI, docker compose, and a minimal vertical slice (health-check endpoint) proving web → API → Postgres and worker → Redis round trips all work. The pixel-matched UI for all 11 routes, real seed data (6 courses/instructors/etc.), and Redis caching logic are still outstanding Phase 1 work — see `# 12. PHASES`, item 1, in the spec.

### Commands

```bash
pnpm install                                   # install all workspaces

# Local dev loop (fast HMR) — bring up infra only, run apps on the host
docker compose up -d postgres redis meilisearch localstack mailpit
pnpm --filter @centop/db db:generate
pnpm --filter @centop/db db:migrate
pnpm --filter @centop/db db:seed
pnpm dev                                       # turbo run dev — all apps, hot reload

# Full-stack smoke test — apps + infra all in containers
docker compose up --build

pnpm lint                                      # turbo run lint (per-package flat ESLint configs)
pnpm typecheck                                 # turbo run typecheck
pnpm test                                      # turbo run test (vitest; passWithNoTests until real tests land)
pnpm build                                     # turbo run build
pnpm --filter @centop/contracts generate       # regenerate the orval client (needs apps/api running, reads /api/docs-json)
```

Ports: web `3000`, api `3001` (Swagger at `/api/docs`), Postgres `5435`, Redis `6380` (shifted from the 5432/6379 defaults to avoid clashing with other local projects — see `docker-compose.yml`), Meilisearch `7700`, LocalStack (S3 stand-in for R2) `4566`, Mailpit UI `8026`.

Single-package commands follow the `pnpm --filter <name> <script>` pattern, e.g. `pnpm --filter @centop/api test:e2e`, `pnpm --filter @centop/db db:studio`.

## Target architecture (as specified in the build prompt)

Monorepo (pnpm + Turborepo), TypeScript strict throughout:

- `apps/web` — TanStack Start 1.x (React 19, Vite 8, SSR + streaming), file-based TanStack Router with Zod-validated search params, TanStack Query for server state, Tailwind v4 + shadcn/ui, Paraglide JS (en/sw/fr), vite-plugin-pwa for offline. **Rendering layer only** — no business logic or direct DB access; it calls the API through a generated client.
- `apps/api` — NestJS 11 (Fastify), Prisma, Zod via nestjs-zod, `@nestjs/swagger`, Pino logging, BullMQ producers. Layering is strict: controller (HTTP mapping only) → application service (use cases, transactions) → repository (Prisma) → domain (pure logic, e.g. completion rules, pricing). No Prisma in controllers, no HTTP types in services.
- `apps/worker` — NestJS standalone app for BullMQ consumers and cron jobs (email/SMS/WhatsApp, certificate PDF, video processing, search re-index, payment reconciliation, outbox dispatch, nudges, payouts, analytics rollup).
- `packages/contracts` — Zod schemas + types shared by web/api; API client generated from OpenAPI via orval, consumed by web through TanStack Query hooks.
- `packages/db`, `packages/ui`, `packages/config` — Prisma schema/migrations/seed, design-system components, shared eslint/tsconfig/prettier/vitest presets.
- Infra: PostgreSQL 17+, Redis 7.4+/8, Meilisearch, Cloudflare R2/S3, Cloudflare Stream or Mux (HLS), Cloudflare CDN.
- Integrations: M-Pesa Daraja, Paystack/Flutterwave, Africa's Talking (OTP/SMS/USSD), WhatsApp Business Cloud API, Resend/SES, Google OAuth, Sentry, OpenTelemetry.

Full data model, API module list, Redis key/caching conventions, and per-phase deliverables are in the spec document — do not duplicate them here; refer to section numbers (`# 5. DATA MODEL`, `# 6. API`, `# 7. CACHING & REDIS`, `# 12. PHASES`) when implementing.

## Non-obvious constraints carried over from the teardown

These are bugs in the current prototype that the rebuild must _not_ reproduce — worth checking against when implementing the corresponding feature:

- **One session, multiple roles.** The prototype has separate learner/instructor identities (signed in as one, header shows the other). The rebuild uses a single session covering all roles a user holds (`UserRole` is multi-valued per user).
- **Certificate codes must resolve to the correct holder.** The prototype has mismatched certificate IDs (wrong holder, "not found" on a freshly earned cert). Certificates are issued with a collision-checked code, Ed25519-signed payload hash, and must verify cryptographically at `/verify/$code`.
- **No derived-data drift.** Course module/lesson counts and durations must be computed from the data (not hard-coded) — the prototype disagrees with itself (4×3=12 vs "16 lessons" labeled, a module mislabeled "42 min" that sums to 33).
- **Catalogue filter state lives in the URL** (shareable, back-button safe) — the prototype's filters are client-only state and can't be bookmarked or shared.
- **Lesson completion is rule-based**, not a single unconditional click (video ≥80% watched, quiz ≥ pass mark, assignment graded PASS, etc.) — see workflow C in the spec.
- Every button needs an accessible name, every content image needs alt text — the audit found both missing in the prototype.

## Design tokens (must match exactly when rebuilding the UI)

OKLCH CSS variables: `--background 98.7% .008 92`, `--foreground 23.7% .026 162`, `--primary 37% .076 151`, `--primary-foreground 99.1% .003 89`, `--secondary 95% .028 133`, `--accent 93.7% .046 80`, `--muted 96.4% .012 84`, `--border 90% .018 101`, `--card 99.8% .003 90`, `--ring 52% .07 151`, `--radius 0.625rem`. Add a terracotta token (~`oklch(62% .13 45)`) plus dark-mode equivalents for every token.

Fonts: Plus Jakarta Sans (headings), DM Sans (body), a serif display face for the single green accent word in headlines. Signature motifs: ✳ glyph dividers, uppercase eyebrow labels, pastel initials avatars, pill buttons with trailing arrow.
