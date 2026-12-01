# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## State of this repository

The root of the repo is `CENTOP Academy — Complete Build Prompt.md` — the single source of truth. It's a superset of an earlier, shorter draft (now retired): same teardown/module-breakdown/design-system/bugs-and-limitations content, same main build prompt (sections 0–12 + acceptance criteria), plus three add-on parts and a reference implementation:

1. A teardown of an existing Lovable-generated prototype (front-end only, no backend/auth/payments/persistence — every piece of data is hard-coded and resets on refresh).
2. The main build prompt (fenced ```markdown block at "The build prompt", sections 0–12 + acceptance criteria) for rebuilding that prototype into a production system, in 9 ordered phases (section 12).
3. **Add-on prompt v3** — three parts that extend the main prompt and are partially interleaved into section 5's data model already:
   - **Part A** (A1–A10): quizzes, unlock rules (gating), certificate approval settings, instructor course-builder UX.
   - **Part B** (B1–B13): self-hosted S3-compatible file storage on SeaweedFS (Garage as supported alternative) — no AWS, no Cloudflare R2.
   - **Part C** (C1–C9): instructor enrolment, commission rates, settlements, payouts, earnings dashboards.
4. **Reference implementation** (section 8): a complete vanilla-JS prototype (`course-builder.css` + `course-builder.js`) implementing the Part A course-builder UX in-memory. This is the _approved behavior_ to port to React (A10) — not something to ship as-is.

**Before doing any implementation work in this repo, read the full spec document first** — it is the source of truth for data model, API shape, caching rules, security requirements, and phase ordering. Do not re-derive architecture decisions that are already specified there.

Phase 1's **skeleton slice** is scaffolded: tooling, CI, docker compose, and a minimal vertical slice (health-check endpoint) proving web → API → Postgres and worker → Redis round trips all work. The pixel-matched UI for all 11 routes, real seed data (6 courses/instructors/etc.), and Redis caching logic are still outstanding Phase 1 work — see `# 12. PHASES`, item 1, in the spec.

A fourth document (`CENTOP Academy — Implementation Pack.md`, since retired) packaged the same spec together with page-by-page build prompts and the full exported Lovable prototype source. Its non-spec content has been extracted into real files, checked into this repo:

- **`docs/page-prompts.md`** — the kickoff porting rules plus one build prompt per route (18 pages). Each page prompt names its phase, which `reference/lovable/` files to copy UI from, what changes from the prototype, which API endpoints it needs, and its acceptance checks. **Read the relevant page prompt before building that route.**
- **`reference/lovable/`** — the exact Lovable-exported prototype source (routes, components, CSS, lib/business-logic with its existing Vitest tests). Reference only — not a workspace package, not linted/built/dockerized. See `reference/README.md`.
- **`reference/standalone/`** — static HTML/CSS/JS replicas of every page, for pixel-diffing (1280px / 390px per the page prompts).
- **`docs/reference/course-builder.css` / `course-builder.js`** — the _approved_ course-builder design (same content as spec §A10), now as real files instead of buried in markdown.

### Commands

```bash
pnpm install                                   # install all workspaces

# Local dev loop (fast HMR) — bring up infra only, run apps on the host
docker compose up -d postgres redis meilisearch seaweedfs clamav mailpit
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

Ports: web `3000`, api `3001` (Swagger at `/api/docs`), Postgres `5435`, Redis `6380` (shifted from the 5432/6379 defaults to avoid clashing with other local projects — see `docker-compose.yml`), Meilisearch `7700`, SeaweedFS S3 gateway `8333` / master `9333`, ClamAV `3310`, Mailpit UI `8026`.

Single-package commands follow the `pnpm --filter <name> <script>` pattern, e.g. `pnpm --filter @centop/api test:e2e`, `pnpm --filter @centop/db db:studio`.

## Target architecture (as specified in the build prompt)

Monorepo (pnpm + Turborepo), TypeScript strict throughout:

- `apps/web` — TanStack Start 1.x (React 19, Vite 8, SSR + streaming), file-based TanStack Router with Zod-validated search params, TanStack Query for server state, Tailwind v4 + shadcn/ui, Paraglide JS (en/sw/fr), vite-plugin-pwa for offline. **Rendering layer only** — no business logic or direct DB access; it calls the API through a generated client.
- `apps/api` — NestJS 11 (Fastify), Prisma, Zod via nestjs-zod, `@nestjs/swagger`, Pino logging, BullMQ producers. Layering is strict: controller (HTTP mapping only) → application service (use cases, transactions) → repository (Prisma) → domain (pure logic, e.g. completion rules, pricing). No Prisma in controllers, no HTTP types in services.
- `apps/worker` — NestJS standalone app for BullMQ consumers and cron jobs (email/SMS/WhatsApp, certificate PDF, video processing, search re-index, payment reconciliation, outbox dispatch, nudges, payouts, analytics rollup, nightly settlement).
- `apps/file-gateway` (**not yet scaffolded** — see Part B2) — dedicated streaming proxy for the private storage bucket, auth'd by short-lived HMAC-signed tokens checked against a Redis revocation list on every request. Lands alongside the storage/course-player work, not in Phase 1.
- `packages/contracts` — Zod schemas + types shared by web/api; API client generated from OpenAPI via orval, consumed by web through TanStack Query hooks.
- `packages/db`, `packages/ui`, `packages/config` — Prisma schema/migrations/seed, design-system components, shared eslint/tsconfig/prettier/vitest presets.
- Infra: PostgreSQL 17+, Redis 7.4+/8, Meilisearch, **self-hosted S3-compatible object storage on SeaweedFS (Garage as alternative) — not AWS/Cloudflare R2** (see Part B), ClamAV for upload scanning, FFmpeg for HLS video (Cloudflare Stream/Mux optional), Cloudflare CDN.
- Integrations: M-Pesa Daraja, Paystack/Flutterwave, Africa's Talking (OTP/SMS/USSD), WhatsApp Business Cloud API, Resend/SES, Google OAuth, Sentry, OpenTelemetry.

Full data model, API module list, Redis key/caching conventions, and per-phase deliverables are in the spec document — do not duplicate them here; refer to section numbers (`# 5. DATA MODEL`, `# 6. API`, `# 7. CACHING & REDIS`, `# 12. PHASES`, `# A`, `# B`, `# C`) when implementing.

## Mapping the add-on parts onto the 9 phases

Section 12's phase list and ordering are unchanged by the add-on parts, but Parts A/B/C aren't assigned a clean 1:1 phase each — use this mapping rather than re-deriving it:

- **Part A (gating, quizzes, certificate modes)** splits across two phases: the _domain rules_ (gates, quiz grading, completion, `CertificateRequest`) are core to **Phase 4** (course player) — the player can't compute completion without them. The _builder UI_ (A6/A10, the React port of the reference `course-builder.js`) is **Phase 6** (instructor studio) work, built once the Phase 4 domain model it depends on already exists.
- **Part B (self-hosted storage)** has no assigned phase number in the spec — treat it as a prerequisite that must land **no later than the start of Phase 4**, since the course player needs a working upload/delivery path (video, resources, images) before lesson content can be real. Course thumbnails (Phase 1's public pages) also need the public bucket, so a minimal storage slice may need to land even earlier than Phase 4 if thumbnails must be real rather than static assets.
- **Part C (instructor commission/payouts)** maps cleanly to **Phase 6**, as section 12 already states explicitly ("instructor enrolment, commission, settlements, payouts and earnings dashboards").

**Build the Prisma schema incrementally, per phase — not all at once.** Section 5 (as merged with Parts A/B/C) is large; several entities (`Gate`, `CertificateRequest`, `Asset`, `Statement`, `InstructorAgreement`) only make sense once their owning phase's business logic exists. Creating all tables up front against code that doesn't exist yet invites schema churn. Rough migration sequence: Phase 2 → `User`/`UserRole`/`RefreshToken`/`OAuthAccount`/`Organization`; Phase 3 → `Order`/`Payment`/`Refund`/`Coupon`; Phase 4 → `Course`/`Module`/`Lesson`/`Quiz`/`Question`/`QuizAttempt`/`Gate`/`UnlockRequest`/`Enrollment`/`LessonProgress`; Phase 5 → `Certificate`/`CertificateRequest`; Phase 6 → `Asset`/`AssetAccessLog`/`InstructorAgreement`/`EarningEntry`/`Statement`/`Payout`/`PlatformSettings`/`InstructorInvite`.

## Porting the prototype UI

Per `docs/page-prompts.md`'s kickoff rules — don't re-derive these:

- Copy `reference/lovable/src/styles.css`, `dashboard.css`, `learning.css` into `packages/ui/src/styles/` unchanged (tokens in `:root`/`.dark`); self-host Plus Jakarta Sans + DM Sans via @fontsource instead of the Google Fonts link.
- Copy `reference/lovable/src/components/ui/*` (shadcn) into `packages/ui`, and `academy-ui.tsx`/`feature-ui.tsx` into `packages/ui/src/academy/` — same component names/props, but strip every `SampleBadge`, persona picker, and `DemoEnrollButton` simulation. Real data comes from the API, never from `reference/lovable/src/lib/*-data.ts` (those become API calls).
- Each prototype route becomes a thin TanStack Start route (`loader` + `head()` + component) plus a feature folder in `apps/web/src/features/<feature>/`.
- Move `reference/lovable/src/lib/course-access.ts` and `course-builder.ts`'s _pure domain logic_ (`evaluateGates`, `moveItem`, `duplicateModule`, `unlockRuleError`, etc.) into the API's domain layer, keeping their existing Vitest tests as the starting suite.
- Build pages in the phase order from `docs/page-prompts.md` / spec §12. A page is done when it matches its `reference/standalone/*.html` replica at 1280px and 390px, has all its states (loading/empty/error/signed-out/no-permission), passes axe, and its acceptance checks pass.

## Non-obvious constraints carried over from the teardown

These are bugs in the current prototype that the rebuild must _not_ reproduce — worth checking against when implementing the corresponding feature:

- **One session, multiple roles.** The prototype has separate learner/instructor identities (signed in as one, header shows the other). The rebuild uses a single session covering all roles a user holds (`UserRole` is multi-valued per user).
- **Certificate codes must resolve to the correct holder.** The prototype has mismatched certificate IDs (wrong holder, "not found" on a freshly earned cert). Certificates are issued with a collision-checked code, Ed25519-signed payload hash, and must verify cryptographically at `/verify/$code`.
- **No derived-data drift.** Course module/lesson counts and durations must be computed from the data (not hard-coded) — the prototype disagrees with itself (4×3=12 vs "16 lessons" labeled, a module mislabeled "42 min" that sums to 33).
- **Catalogue filter state lives in the URL** (shareable, back-button safe) — the prototype's filters are client-only state and can't be bookmarked or shared.
- **Lesson completion is rule-based**, not a single unconditional click (video ≥80% watched, quiz ≥ pass mark, assignment graded PASS, etc.) — see workflow C in the spec.
- **Gates replace the old `prerequisiteLessonId` field.** Module/lesson unlocking is a composable set of `Gate` rows (`PREVIOUS_COMPLETE`, `QUIZ_PASS`, `INSTRUCTOR_APPROVAL`), not a single FK — see workflow G and Part A.
- **Certificates are not unconditional.** Each course has a `certificateMode` (`AUTO` | `INSTRUCTOR_APPROVAL` | `NONE`) chosen by its instructor; `INSTRUCTOR_APPROVAL` routes through a `CertificateRequest` in the instructor's Approvals inbox before issuance — see workflow C.
- **The course builder is the one page that does NOT port from `reference/lovable/`.** `reference/lovable/src/components/course-builder.tsx` (inline rows + a separate unlock-rule dialog) was superseded — build `/teach`'s builder from `docs/reference/course-builder.css`/`course-builder.js` instead (outline-for-structure, side-sheet-for-details, inline quiz questions). Only the _domain logic_ in `course-builder.ts`/`course-access.ts` carries over, not the `.tsx` layout.
- Every button needs an accessible name, every content image needs alt text — the audit found both missing in the prototype.

## Design tokens (must match exactly when rebuilding the UI)

OKLCH CSS variables: `--background 98.7% .008 92`, `--foreground 23.7% .026 162`, `--primary 37% .076 151`, `--primary-foreground 99.1% .003 89`, `--secondary 95% .028 133`, `--accent 93.7% .046 80`, `--muted 96.4% .012 84`, `--border 90% .018 101`, `--card 99.8% .003 90`, `--ring 52% .07 151`, `--radius 0.625rem`. Add a terracotta token (~`oklch(62% .13 45)`) and a `--warning` token (`oklch(93% .05 30)` background / `oklch(45% .15 30)` foreground — read from `docs/reference/course-builder.css`'s `.c2-chip.warn` rule) plus dark-mode equivalents for every token. The real `reference/lovable/src/styles.css` has the full token set including `--success` (see `docs/page-prompts.md` 2.0).

Fonts: Plus Jakarta Sans (headings), DM Sans (body), a serif display face for the single green accent word in headlines. Signature motifs: ✳ glyph dividers, uppercase eyebrow labels, pastel initials avatars, pill buttons with trailing arrow.
