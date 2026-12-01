# CENTOP Academy — Teardown & Build Prompt

Dec 1, 2026 · @Dnjau

## Summary

CENTOP Academy is a front-end-only prototype of an African learning platform: a polished UI with no backend, real auth, payments or persistence. Every learner, instructor, course, post and certificate is hard-coded sample data, and any change disappears on refresh.

- **Built with:** Lovable, on TanStack Router/Start (React + TypeScript), Tailwind CSS with shadcn-style CSS variables, Radix-style accessible primitives. No localStorage is used; state lives in memory only.
- **Three subject areas:** Agriculture, Sustainability, Business skills. Six courses, six instructors, two sample learners (John Mungai, David Njau), prices in KSh.
- **Three roles implied:** learner, instructor, and (missing) admin.
- **What is real:** routing, filtering, the course player's progress bar, simulated checkout states, certificate rendering and the verify lookup against a fixed list.
- **What is fake:** sign-in (persona picker), payment (Simulate success / failure buttons), enrollment, notes, community posts, instructor drafts, newsletter.

To rebuild it "100%" you need the same UI plus the backend it pretends to have. The build prompt at the end specifies both.

## Module-by-module breakdown

Eleven routes, tested end to end on 1 Dec 2026. Each row says what the module does now and how it works under the hood.

| Route | Module | What it does | How it works today |
| --- | --- | --- | --- |
| `/` | Home | Hero, stats strip (2,400+ learners, 6 courses, 1,180 certificates, 18 countries), 3 featured courses, "Our story", instructor cards, partner logos, testimonial, 3 field-note articles, newsletter form, footer | Static sections; numbers and articles hard-coded; article links go nowhere; newsletter does nothing |
| `/courses` | Catalogue | Keyword search + 6 filters: learning path, format (self-paced / live / hybrid), price (free / paid), level, language, duration; result count; empty state with Clear filters | Client-side filtering of an in-memory array; filters not reflected in the URL, so results can't be shared or bookmarked |
| `/courses/:slug` | Course detail | Breadcrumb, rating + learner count, instructor link, 6-image gallery, outcomes, "useful details" (time, format, level, language, credential), audience, module accordion with lesson durations and a Preview tag, review, FAQ accordion, sticky enroll card, related courses; 404 state for unknown slugs | Static data; per-page `<title>` and meta description set; no JSON-LD |
| `/checkout/:slug` | Checkout | Pick persona if signed out → order summary (fee, KES, total) → Mobile money / Card toggle → Simulate payment or Simulate failure → success panel with Start learning | No gateway; state machine of idle → failed / confirmed, enrollment held in memory |
| `/learn/:slug` | Course player | Lesson title, type + duration, image, body, "Bring the idea into practice" checklist, field-note textarea, Previous / Complete lesson / Next, sidebar outline with % progress; at 100% shows View certificate | Every lesson uses the same template text; any lesson can be opened out of order; notes are not saved; reading lessons only (no video, quiz or assignment) |
| `/dashboard` | My learning | Persona picker → welcome, 3 KPIs (enrolled, lessons done, goals), course cards with progress + "Up next", All / In progress / Completed tabs, 3 milestone goals | Hard-coded per persona; goals are not editable |
| `/certificates` | My certificates | Card per completed course with ID and View & verify | Generated in memory on completion |
| `/verify`, `/verify/:id` | Public verification | ID lookup → certificate render (name, course, ID) with Print / save PDF, Copy link, View course; "not found" state | Looks up a fixed sample list; no issue date, QR code or signature |
| `/community` | Discussion board | Topic chips, search, threads with replies, persona picker to post/reply, new-post form (topic, title ≤140 chars, body) | In-memory list; new posts appear at the top until refresh; no moderation, voting or notifications |
| `/instructors`, `/instructors/:slug` | Instructor directory + profile | 6 instructor cards with tags → profile with bio, tags, their courses | Static |
| `/teach` | Instructor studio | Pick instructor persona → 4-step guide → form: title, category, format, price (KSh, 0 = free), modules with lesson titles → "Your drafts" list | Drafts kept in memory; never reach the catalogue; no lesson content, media, description, review or publish step |

Cross-cutting: a secondary nav (My learning, Certificates, Verify, Community, Instructors, Instructor studio) appears on signed-in areas; a "Sample content" badge marks every page; a mobile menu button exists.

## Design system

Warm, editorial, earthy: cream paper background, deep forest-green primary, ochre/terracotta accents, big tight-tracked headlines with one word set in a serif italic-green ("grow **everywhere.**", "Find your **next thing.**").

| Token | Value (OKLCH, as read from the live CSS) | Use |
| --- | --- | --- |
| `--background` | `oklch(98.7% .008 92)` | Cream page |
| `--foreground` | `oklch(23.7% .026 162)` | Near-black green text |
| `--primary` | `oklch(37% .076 151)` | Forest green buttons, links |
| `--primary-foreground` | `oklch(99.1% .003 89)` | Text on primary |
| `--secondary` | `oklch(95% .028 133)` | Pale sage panels, hero band on /courses |
| `--accent` | `oklch(93.7% .046 80)` | Sand / ochre highlights (the "Learn with purpose" sticker) |
| `--muted` | `oklch(96.4% .012 84)` | Section backgrounds |
| `--border` | `oklch(90% .018 101)` | Hairlines |
| `--card` | `oklch(99.8% .003 90)` | Cards |
| `--ring` | `oklch(52% .07 151)` | Focus ring |
| `--radius` | `0.625rem` | Cards, inputs, buttons |

- **Type:** Plus Jakarta Sans for headings (h1 65px / weight 730, tight tracking); DM Sans for body; a serif display face for the accent word. Fallback Avenir Next.
- **Signature motifs:** the ✳ asterisk glyph as a section divider; small uppercase eyebrow labels ("The bigger picture", "Made for the work ahead"); initials avatars in pastel circles (AW, NO, TM); terracotta "Sample content" pill.
- **Components:** pill buttons with trailing arrow, tag chips on course cards (category, price, format, language), stat strip with circular icon badges, two-column course detail with sticky right enroll card, sidebar filters, accordion modules, progress bars, certificate frame with ribbon icon.
- **Imagery:** documentary photos of African learners in fields, offices and workshops; 4:3 course thumbnails with rounded corners.

## Bugs and limitations found during testing

**Bugs (fix in the rebuild):**

1. Session is lost on any full page load: signed in as David on `/learn`, then opening `/verify` directly showed "Sign in" again.
2. Learner and instructor identities are separate: the studio shows "Welcome, Amina" while the header still says Sign in.
3. Certificate IDs don't match the holder: David's certificate is `SAMPLE-kwame-small-business-finance`; John's is `SAMPLE-amina-community-composting` (Amina is an instructor). The freshly earned one then returns "Certificate not found".
4. Course data disagrees with itself: Climate-Smart Farming says 4 modules / 16 lessons on the detail page, 4 × 3 = 12 in the accordion, and 12 on the dashboard. Module 1's lessons total 33 min but it is labelled 42 min. Module 4 is titled "Module 4".
5. Copy errors: "Your matches is here.", "1 replies", "1 modules · 1 lessons".
6. The checkout persona buttons and the studio persona buttons have no accessible name (screen readers announce "button").
7. Top nav wraps to two lines ("Explore / courses", "My / learning") at \~880px width.
8. Empty community post submit does nothing and shows no error message.
9. Three of four course-page images have no `alt` text.

**Limitations (missing features):**

- No real auth, roles, profiles or password reset.
- No payments (M-Pesa, card), receipts, refunds, coupons or invoices.
- Lessons are text-only; no video, audio, downloadable files, quizzes, assignments or grading.
- No prerequisites or lesson locking; completion is a single click with no checks.
- Notes, goals, posts, drafts and progress aren't saved.
- Instructor studio can't write lesson content, upload media, set outcomes or publish; no review queue or admin.
- Certificates have no issue date, QR code, digital signature, revocation or LinkedIn share.
- Search is exact keyword only; filters aren't in the URL.
- No notifications, email, reminders or analytics.
- No offline mode or low-bandwidth handling, which matters for rural learners.
- Single language (English) despite a language filter.
- No SEO structured data (Course schema), no sitemap.

## Improvements borrowed from other learning platforms

The biggest gains for CENTOP's audience (smallholder farmers, small-business owners, community groups) come from mobile money, low-bandwidth learning and proof of applied skill. Ranked by impact for that audience:

| # | Improvement | Pattern seen in | Why it matters for CENTOP |
| --- | --- | --- | --- |
| 1 | M-Pesa STK push + Airtel Money, card via Paystack/Flutterwave, pay-in-instalments, scholarships/sponsor codes | Regional ed-tech, Udemy coupons | Most learners pay by phone; NGOs and co-ops sponsor cohorts |
| 2 | Low-bandwidth mode: PWA offline lessons, adaptive video (HLS 240p–1080p), audio-only lessons, data-saver toggle | Khan Academy Lite, Kolibri | Rural connectivity and data cost |
| 3 | SMS / WhatsApp / USSD lesson nudges and micro-lessons | Eneza Education, M-Shule | Reaches feature-phone users; boosts completion |
| 4 | Lesson types: video, audio, reading, quiz (auto-graded), assignment (peer or instructor graded), field-task with photo upload, live session | Coursera, edX | Real assessment makes the certificate meaningful |
| 5 | Completion rules + prerequisites (watch ≥ 80%, pass quiz ≥ 70%, submit field note) | Coursera, Moodle | Stops one-click completion |
| 6 | Verifiable certificates: unique ID, issue date, QR, signed hash, revocation, LinkedIn add, Open Badges 3.0 | Coursera, Credly | Employers and funders can trust them |
| 7 | Cohorts and live sessions with calendar, Zoom/Meet links, recordings | Maven, Coursera | "Live" and "Hybrid" formats already exist in filters |
| 8 | Streaks, XP, weekly goals, reminders | Duolingo | Habit-forming; the dashboard already has "goals" |
| 9 | Course-level Q&A tied to lessons, upvotes, instructor-answered badge, moderation, reports | Udemy Q&A, Stack Overflow | Community today is a flat list |
| 10 | Instructor studio: rich lesson editor, media upload, quiz builder, drip schedule, preview-as-learner, submit-for-review, revenue + learner analytics | Teachable, Kajabi, Udemy | Today it only stores titles |
| 11 | Admin console: approve courses, manage users, refunds, payouts, content flags, platform analytics | Moodle, Thinkific | Missing role entirely |
| 12 | Multilingual UI + content (English, Kiswahili, French, Amharic), subtitles | edX, Coursera | Language filter exists but has one option |
| 13 | Search with typo tolerance and facets in the URL | Algolia/Meilisearch on most platforms | "farmng" should still find farming |
| 14 | Organisation accounts: co-ops, NGOs, SACCOs buy seats and track their members | Coursera for Business, LinkedIn Learning | B2B revenue line; matches "Partner with us" |
| 15 | Recommendations: "because you finished X", learning paths across courses | Coursera, LinkedIn Learning | Grows enrollments per learner |

Also fix the basics: WCAG 2.2 AA, Course JSON-LD + sitemap, per-page Open Graph images, 404/500 pages, cookie-consent, and Kenya Data Protection Act 2019 compliance (consent, data export, deletion).

## The build prompt

Copy everything in the block below into your AI coding tool (Claude Code, Cursor, Lovable, etc.). This is the final version: paste it as is. It builds in 9 phases; if your tool has a short context, paste sections 0–11 once, then one phase at a time. Stack: TanStack Start front end + NestJS API in one monorepo, PostgreSQL + Prisma, Redis for cache, sessions, rate limits and queues.

```markdown
# ROLE
You are a senior full-stack engineer and product designer. Build CENTOP ACADEMY, a production-grade e-learning platform for practical, sustainability-focused learning across Africa (Agriculture, Sustainability, Business skills). Reproduce the existing prototype's UI 1:1 (routes, layouts, copy tone, design tokens below), then replace every simulated feature with a real, persistent, secure implementation, and add the improvements listed. Work in the phases in section 12. At the end of each phase the app must build, pass lint/typecheck/tests, and run locally with `docker compose up`. Do not ask me to confirm stack choices; they are final. Ask only when a requirement is genuinely ambiguous.

# 0. EXISTING CODE
The prototype was generated by Lovable on TanStack Router/Start + React + Tailwind + shadcn/ui. Reuse its components, route structure and styles where they match this spec; upgrade it to TanStack Start 1.x stable (>= 1.169, Vite 8) and remove all hard-coded sample data, persona pickers, "Simulate payment/failure" buttons and "Sample content" badges.

# 1. TECH STACK (final)
- Runtime: Node.js 24 LTS, pnpm, Turborepo monorepo, TypeScript strict everywhere.
- apps/web: TanStack Start 1.x (React 19, Vite 8, SSR + streaming), TanStack Router (file-based, type-safe params; validate search params with Zod via `validateSearch`), TanStack Query (server state, SSR-hydrated), TanStack Form or React Hook Form + Zod, Tailwind CSS v4 + shadcn/ui (Radix), Paraglide JS for i18n (en, sw, fr), vite-plugin-pwa (Workbox) for offline, hls.js for video. The web app is a rendering layer only: NO business logic or DB access in it; it calls the API.
- apps/api: NestJS 11 (Fastify adapter), Prisma ORM, Zod validation via nestjs-zod, @nestjs/swagger for OpenAPI, Pino logging, BullMQ producers.
- apps/worker: NestJS standalone app running BullMQ consumers and cron jobs.
- packages/contracts: Zod schemas + TS types shared by web and api; typed API client generated from the OpenAPI spec (orval) and used by web through TanStack Query hooks.
- packages/db (Prisma schema, migrations, seed), packages/ui (design-system components), packages/config (eslint, tsconfig, prettier, vitest presets).
- Data & infra: PostgreSQL 17+, Redis 7.4+/8, Meilisearch (search), Cloudflare R2 or S3 (files), Cloudflare Stream or Mux (HLS video), Cloudflare CDN in front of web and media.
- Integrations: M-Pesa Daraja (STK Push + callbacks + transaction status query), Paystack or Flutterwave (cards, Airtel Money), Africa's Talking (SMS OTP, SMS nudges, USSD), WhatsApp Business Cloud API (nudges), Resend or AWS SES (email), Google OAuth, Sentry, OpenTelemetry -> Grafana/Tempo/Loki.
- Deployment: Docker images for web, api, worker; docker compose for local (web, api, worker, postgres, redis, meilisearch, minio, mailpit); staging + production on a container platform (Fly.io, Render, AWS ECS or Kubernetes) with managed Postgres and Redis.

# 2. DESIGN SYSTEM (match exactly)
CSS variables (OKLCH): --background 98.7% .008 92; --foreground 23.7% .026 162; --primary 37% .076 151; --primary-foreground 99.1% .003 89; --secondary 95% .028 133; --accent 93.7% .046 80; --muted 96.4% .012 84; --border 90% .018 101; --card 99.8% .003 90; --ring 52% .07 151; --radius 0.625rem. Add a terracotta token for badges/warnings (~ oklch(62% .13 45)) and dark-mode equivalents for every token.
Fonts (self-hosted, font-display: swap, latin subset): Plus Jakarta Sans for headings (h1 ~65px desktop, weight 730, tight tracking), DM Sans for body, a serif display face for the single green accent word in headlines (e.g. "Good ideas grow *everywhere.*", "Find your *next thing.*").
Motifs: ✳ glyph dividers, small uppercase eyebrow labels, pastel initials avatars, pill buttons with trailing arrow, tag chips on course cards (category, price, format, language), stat strip with circular icon badges, two-column course detail with sticky enroll card, accordion modules, progress bars, certificate frame with ribbon icon. Documentary photography of African learners.
Responsive: mobile-first; top nav collapses to a sheet menu below 1024px (the prototype wraps to two lines at ~880px; fix it).
Accessibility: WCAG 2.2 AA. Every button has an accessible name, every content image has alt text, visible focus rings, keyboard-operable accordions/menus, prefers-reduced-motion respected, colour contrast checked for all token pairs.

# 3. ROLES & PERMISSIONS
Roles: LEARNER, INSTRUCTOR, ORG_ADMIN, MODERATOR, ADMIN. A user can hold several roles, and ONE session covers all of them (the prototype's split learner/instructor identity is a bug). Enforce in the API with NestJS guards + a policy layer `can(user, action, resource)` including ownership checks (an instructor edits only their own courses). The web app hides UI the user can't use, but the API is the only authority.

# 4. PAGES & WORKFLOWS
Keep the prototype's routes; add the new ones. Every route defines `head()` (title, description, canonical, Open Graph, Twitter card), a loader that prefetches via TanStack Query, a pending component (skeleton), an error component and a not-found component.

/ Home: hero, live platform stats, featured courses, "Our story", instructors, partners, testimonial, latest 3 field-note articles, newsletter (double opt-in), footer.
/courses: Meilisearch-backed search with typo tolerance; facets: learning path, format, price, level, language, duration; sort; ALL search/filter/sort/page state lives in typed URL search params (shareable, back-button safe); empty state with Clear filters. Use Intl.PluralRules for all counts ("1 course", "2 courses").
/courses/$slug: breadcrumb, real aggregated rating, learner count, instructor, gallery, outcomes, details, audience, curriculum accordion with lesson types and durations COMPUTED from data, playable free-preview lessons, reviews (verified enrollees only), FAQ, sticky price/enroll card, related courses, Course JSON-LD.
/checkout/$slug: auth required. Order summary, coupon/sponsor code, payment method: M-Pesa (phone -> STK Push -> "check your phone" screen that receives status over SSE, with fallback polling), card/Airtel via Paystack/Flutterwave. Free courses enroll directly. Success -> receipt email + SMS + "Start learning".
/learn/$slug/$lessonId: lesson types VIDEO (HLS, resume position, captions, speed, 240p option), AUDIO, READING (rich text), QUIZ (auto-graded, attempt limit, pass mark, explanations), ASSIGNMENT and FIELD_TASK (text + photo/file upload, rubric, instructor or peer grading), LIVE (calendar, join link, recording). Sidebar outline with real progress and lock states (prerequisites, drip), autosaved field notes, downloadable resources, "Download for offline", per-lesson Q&A tab.
/dashboard: enrolled courses with progress + resume, In progress/Completed tabs, editable goals, streak + weekly XP, upcoming live sessions, recommendations.
/certificates, /verify, /verify/$code: see workflow C.
/community: topic- and course-scoped threads, search, upvotes, accepted/instructor answers, replies, @mentions, report -> moderation queue, rate-limited posting, inline validation errors (empty submit must show a message).
/instructors, /instructors/$slug: directory + profile with courses, ratings, learner count.
/teach (Instructor studio): my courses with status; course editor (details, outcomes, audience, pricing in KES + optional USD, media), drag-and-drop curriculum builder, lesson editor per type (rich text via Tiptap), quiz builder, rubric builder, drip schedule, preview-as-learner, submit for review; analytics (enrolments, completion funnel, quiz item stats, revenue, payouts).
/admin: course review queue (approve / request changes with notes), users & roles, orders & refunds, payouts, coupons, moderation queue, certificate revocation, site content (home stats override, articles, partners), audit log viewer, queue dashboard (Bull Board).
/org: org admins buy seats, invite members by phone/email, assign courses, view progress, export CSV.
/account: profile, legal name for certificates, language, notification preferences (email/SMS/WhatsApp), data-saver toggle, connected logins, active sessions, download my data, delete account.
/articles, /articles/$slug: "Field notes" blog stored in Postgres (MDX body), managed in /admin.
/sign-in, /sign-up, /verify-otp, /forgot-password, /reset-password, plus 404 and 500 pages in the brand style.

Core workflows:
A. Auth: phone OTP (Africa's Talking), email + password (Argon2id), or Google OAuth. The API issues a short-lived access JWT (15 min) and a rotating refresh token, both in httpOnly, Secure, SameSite=Lax cookies scoped to the parent domain (web at app.<domain>, api at api.<domain>). Refresh tokens stored hashed with a family id; reuse of a rotated token revokes the whole family. During SSR the web server forwards the incoming cookie to the API; never expose tokens to client JS. Email/phone verification, password reset, optional TOTP 2FA (required for instructor payouts and admins).
B. Enrolment & payment: POST /orders with Idempotency-Key -> Order PENDING -> initiate payment -> provider callback/webhook (verify signature / source IP, idempotent upsert of Payment by providerRef) -> on SUCCESS, in one DB transaction: Order PAID, Enrollment ACTIVE, outbox event `enrollment.created` -> worker sends receipt + welcome. STK not confirmed in 120 s -> worker calls the transaction-status API -> mark PAID/FAILED/EXPIRED. Admin refunds within the policy window reverse the enrollment.
C. Learning & certificates: video heartbeats every 15 s (buffered in Redis, flushed by the worker) update LessonProgress. A lesson is COMPLETE only when its completionRule passes (e.g. video >= 80% watched, quiz >= pass mark, assignment graded PASS, reading open >= N seconds). When all required lessons are complete: Enrollment COMPLETED -> issue Certificate with a human code (format CTP-YYYY-XXXX-XXXX, Crockford base32, collision-checked), issue date, holder's legal name, course, hours, primary instructor, SHA-256 hash of the canonical payload signed with an Ed25519 server key, and a QR code linking to /verify/$code. The worker renders the PDF (Playwright print of a certificate route) to R2, emails it, and exposes LinkedIn "Add to profile" + Open Badges 3.0 JSON. /verify/$code shows VALID, REVOKED (with reason and date) or NOT FOUND.
D. Course publishing: DRAFT -> IN_REVIEW -> CHANGES_REQUESTED -> IN_REVIEW -> PUBLISHED -> ARCHIVED. Publishing snapshots a CourseVersion; edits to a published course create a new draft version; learners stay on the version they enrolled in unless an admin migrates them. Publishing triggers search re-index and cache purge.
E. Community moderation: spam/profanity check on create, 3 distinct reports auto-hide pending review, moderator actions written to the audit log, users notified of outcomes.
F. Nudges: daily cron finds learners inactive 3/7/14 days and sends email/SMS/WhatsApp per preferences; quiet hours 21:00-07:00 in each user's timezone (default Africa/Nairobi); one-click unsubscribe.

# 5. DATA MODEL (Prisma; UUIDv7 ids; createdAt/updatedAt on every table; deletedAt soft delete where noted; money as integer minor units + ISO currency)
User(id, email? UNIQUE, phone? UNIQUE (E.164, encrypted at rest + hashed lookup column), passwordHash?, name, legalName?, avatarUrl, locale, country, timezone, dataSaver, emailVerifiedAt, phoneVerifiedAt, twoFactorSecret?, deletedAt)
UserRole(userId, role) PK(userId, role)
RefreshToken(id, userId, familyId, tokenHash, userAgent, ip, expiresAt, revokedAt)
OAuthAccount(userId, provider, providerUserId) UNIQUE(provider, providerUserId)
Consent(id, userId, kind, version, grantedAt, withdrawnAt)
InstructorProfile(userId PK, slug UNIQUE, headline, bio, expertiseTags[], payoutMethod, payoutPhone, verifiedAt)
Organization(id, name, type[COOP|NGO|SACCO|COMPANY], seatsPurchased) | OrgMember(orgId, userId, role) | SeatAssignment(orgId, userId, courseId)
Category(id, slug UNIQUE, name) | Tag(id, slug UNIQUE)
Course(id, slug UNIQUE, title, subtitle, description, categoryId, level[INTRO|INTERMEDIATE|ADVANCED], format[SELF_PACED|LIVE|HYBRID], language, priceMinor, currency, isFree, status, outcomes[], audience, thumbnailUrl, publishedVersionId?, ratingAvg, ratingCount, enrollmentCount, durationMinutes (derived), lessonCount (derived), deletedAt)
CourseInstructor(courseId, userId, isPrimary, revenueSharePct)
CourseVersion(id, courseId, version, snapshot JSONB, publishedAt) UNIQUE(courseId, version)
Module(id, courseVersionId, position, title)
Lesson(id, moduleId, position, title, type[VIDEO|AUDIO|READING|QUIZ|ASSIGNMENT|FIELD_TASK|LIVE], durationMinutes, isPreview, isRequired, completionRule JSONB, content JSONB, videoAssetId?, dripDaysAfterEnroll?, prerequisiteLessonId?)
Resource(id, lessonId, fileKey, name, sizeBytes, mime)
Quiz(id, lessonId UNIQUE, passMarkPct, maxAttempts, shuffle) | Question(id, quizId, type[SINGLE|MULTI|TRUE_FALSE|SHORT], prompt, options JSONB, answer JSONB, explanation, position)
QuizAttempt(id, quizId, userId, answers JSONB, scorePct, passed, startedAt, submittedAt)
Rubric(id, lessonId UNIQUE, criteria JSONB) | AssignmentSubmission(id, lessonId, userId, text, fileKeys[], status[SUBMITTED|PASS|RESUBMIT], grade, feedback, gradedById, gradedAt)
LiveSession(id, lessonId, startsAt, endsAt, joinUrl, recordingUrl)
Order(id, userId, courseId, orgId?, amountMinor, currency, couponId?, status[PENDING|PAID|FAILED|EXPIRED|REFUNDED], idempotencyKey UNIQUE)
Payment(id, orderId, provider[MPESA|PAYSTACK|FLUTTERWAVE], providerRef UNIQUE, phoneHash?, amountMinor, status, rawPayload JSONB, receivedAt)
Refund(id, paymentId, amountMinor, reason, status, processedById) | Coupon(id, code UNIQUE, pctOff?, amountOffMinor?, maxUses, usedCount, expiresAt, courseId?, sponsorOrgId?)
Payout(id, instructorId, periodStart, periodEnd, amountMinor, status, providerRef)
Enrollment(id, userId, courseId, courseVersionId, source[PURCHASE|FREE|ORG|COUPON], status[ACTIVE|COMPLETED|REFUNDED|EXPIRED], enrolledAt, completedAt, lastLessonId) UNIQUE(userId, courseId)
LessonProgress(enrollmentId, lessonId, status[NOT_STARTED|IN_PROGRESS|COMPLETE], positionSeconds, percentWatched, completedAt) PK(enrollmentId, lessonId)
Note(id, userId, lessonId, body) UNIQUE(userId, lessonId) | Goal(id, userId, courseId?, title, dueAt, doneAt)
Certificate(id, code UNIQUE, enrollmentId UNIQUE, userId, courseId, holderName, issuedAt, hoursCompleted, payloadHash, signature, pdfKey, revokedAt, revokeReason)
Review(id, courseId, userId, rating 1-5, body, status) UNIQUE(courseId, userId)
Thread(id, authorId, categoryId, courseId?, lessonId?, title (<=140), body, upvotes, replyCount, acceptedReplyId?, status[VISIBLE|HIDDEN|LOCKED], deletedAt)
Reply(id, threadId, authorId, body, upvotes, isInstructorAnswer, status, deletedAt) | Vote(userId, targetType, targetId, value) PK(userId, targetType, targetId) | Report(id, reporterId, targetType, targetId, reason, status) UNIQUE(reporterId, targetType, targetId)
Article(id, slug UNIQUE, title, excerpt, bodyMdx, category, readMinutes, coverKey, publishedAt, authorId)
NewsletterSubscriber(email UNIQUE, confirmedAt, unsubscribedAt)
Notification(id, userId, type, payload JSONB, channel, sentAt, readAt) | NotificationPref(userId, channel, type, enabled) PK(userId, channel, type)
XpEvent(id, userId, kind, points) | Streak(userId PK, current, longest, lastActiveDate)
OutboxEvent(id, type, payload JSONB, createdAt, processedAt)
AuditLog(id, actorId, action, entityType, entityId, before JSONB, after JSONB, ip, createdAt)
Indexes: every FK; Course(status, categoryId, isFree, format, level, language); Enrollment(userId, status); Thread(categoryId, createdAt DESC); Payment(orderId); OutboxEvent(processedAt) partial where null.
Seed: recreate the prototype's 6 courses, 6 instructors (Amina Wekesa, Nia Okafor, Tendai Moyo, Nuru Kamau, Chika Mensah, Zola Dlamini), learners John Mungai and David Njau, community threads and articles, with internally CONSISTENT lesson counts and durations (the prototype's 16 vs 12 lessons and 33 vs 42 min mismatches must not recur).

# 6. API (REST, /api/v1, OpenAPI at /api/docs)
Modules (bounded contexts): auth, users, catalog, search, learning, assessment, commerce, certification, community, studio, org, admin, content, notifications. Public: GET courses (cursor pagination, filters), GET courses/:slug, GET courses/:slug/curriculum, GET instructors, GET articles, GET certificates/:code/verify. Authenticated: me, enrollments, progress (PUT heartbeat, POST complete), notes, goals, quizzes/:id/attempts, submissions, orders, payments/:orderId/status (+ SSE stream), threads/replies/votes/reports, studio/courses/**, org/**, admin/**. Webhooks: POST /webhooks/mpesa, /webhooks/paystack (or /flutterwave), /webhooks/video. Conventions: Zod validation on every input; errors as RFC 9457 problem+json with a stable `code`; Idempotency-Key header on POST orders and payments; ETag + Cache-Control on public GETs; request id propagated to logs and traces; version in the path.

# 7. CACHING & REDIS
Key naming: `centop:{env}:{domain}:{id}`. One typed CacheService (get-or-set with a short Redis lock to prevent cache stampedes, JSON serialisation, hit/miss metrics).
- API cache-aside: course detail `course:{slug}:v{version}` 10 min; catalogue facet counts 5 min; home stats 15 min; instructor profile 30 min; certificate verify `cert:{code}` 24 h; article 1 h. Invalidate on domain events (publish, update, revoke, review) by deleting keys and bumping version keys; TTL is a safety net, not the correctness mechanism.
- HTTP/CDN: public SSR pages (home, catalogue, course detail, instructors, articles, verify) send `Cache-Control: public, s-maxage=300, stale-while-revalidate=86400`; authenticated pages send `private, no-store`. The worker purges CDN URLs on publish/update via the Cloudflare API.
- Sessions & auth: refresh-token family state, OTP codes (hashed, TTL 5 min, max 5 attempts), login attempt counters, access-token denylist on logout (TTL = token lifetime).
- Rate limits (sliding window, @nestjs/throttler with Redis storage): OTP send 3/10 min per phone; login 10/15 min per IP+identifier; posting 5/min per user; payment initiation 3/min per user; public verify 60/min per IP; global 300/min per IP.
- Idempotency: `idem:{key}` stores the first response for 24 h (checkout, webhooks).
- Hot counters: progress heartbeats in Redis hashes flushed to Postgres every 30 s; view counts; upvotes.
- Sorted sets: weekly XP leaderboards per course and per org; trending threads.
- Pub/sub: payment status -> SSE to the checkout page; new replies -> SSE on an open thread.
- BullMQ queues: email, sms, whatsapp, certificate-pdf, video-processing, search-index-sync, payment-reconcile, outbox-dispatch (every 5 s), nudges (daily cron), payouts (monthly), analytics-rollup (nightly). Exponential backoff, max attempts per queue, dead-letter queue, alerts on DLQ growth.
- Client: TanStack Query staleTime 60 s for catalogue, 0 for progress; optimistic updates for notes, votes and lesson completion with rollback on error.

# 8. PERFORMANCE & LOW-BANDWIDTH
SSR with streaming and route-level code splitting; prefetch on link intent; images through Cloudflare Images (or imgproxy) with AVIF/WebP srcset, explicit width/height, lazy below the fold, blur placeholders. Budgets enforced in CI: LCP < 2.5 s and INP < 200 ms on a Fast 3G, mid-tier Android profile; initial JS < 170 KB gzip. Data-saver mode: no autoplay, 240p default, low-quality images, no background prefetch. PWA: precache the app shell, store downloaded lessons (text, audio, low-res video) in IndexedDB/Cache Storage, queue progress and notes offline and sync on reconnect (Background Sync).

# 9. SECURITY & COMPLIANCE
OWASP ASVS Level 2. Strict CSP with nonces, HSTS and secure headers on web and api; CSRF protection on cookie-authenticated mutations (double-submit token or Origin check); CORS allow-list; Zod validation + output encoding; rich text sanitised server-side before storage; signed short-lived URLs for private media, uploads (pre-signed PUT with size/MIME limits + antivirus scan job) and certificate PDFs; webhook signature/IP verification; secrets only via environment + a secret manager, validated at boot; phone numbers encrypted at rest; no PII in logs; audit log for every admin/moderator action; Dependabot, `pnpm audit` and CodeQL in CI. Kenya Data Protection Act 2019: consent records, privacy policy, cookie consent (non-essential off by default), data export within 30 days, account deletion with anonymisation of community content.

# 10. CODING STANDARDS
- TypeScript strict (`noUncheckedIndexedAccess`, no `any`, no non-null assertions without a comment); ESLint (typescript-eslint strict-type-checked, import order, react-hooks, jsx-a11y) + Prettier; Conventional Commits; Husky + lint-staged; PRs need green CI and one review.
- API: one NestJS module per bounded context. Layering: controller (HTTP mapping only) -> application service (use cases, transactions) -> repository (Prisma) -> domain (pure logic, e.g. completion rules, pricing). No Prisma calls in controllers; no HTTP types in services. Typed domain errors mapped to problem+json in one global exception filter. Domain events via the outbox table so they are never lost.
- Web: feature folders (`src/features/catalog`, `player`, `checkout`, `community`, `studio`, `admin`, ...) each with components, hooks, queries and tests; routes stay thin (loader + layout); server state only via TanStack Query hooks from the generated client; design tokens only (no hard-coded colours or spacing); all user-facing copy in Paraglide message files; no business rules duplicated from the API.
- General: SOLID, small pure functions, early returns, descriptive names, TSDoc on exported functions, comments explain why not what. Config validated with Zod at startup (12-factor). Every schema change is a Prisma migration; no manual DB edits. Feature flags for risky releases.
- Folder layout:
  apps/web/src/{routes,features,components,lib,styles,i18n}
  apps/api/src/{modules/<context>/{controllers,services,repositories,domain,dto},common,config,main.ts}
  apps/worker/src/{processors,crons,main.ts}
  packages/{contracts,db,ui,config}
- Provide `.env.example` listing: DATABASE_URL, REDIS_URL, MEILI_URL, MEILI_KEY, JWT keys, CERT_SIGNING_KEY, R2_*, VIDEO_PROVIDER_*, MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_CALLBACK_URL, PAYSTACK_SECRET (or FLW_*), AT_USERNAME, AT_API_KEY, WHATSAPP_*, EMAIL_*, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SENTRY_DSN, OTEL_EXPORTER_OTLP_ENDPOINT, CLOUDFLARE_API_TOKEN, APP_URL, API_URL.

# 11. TESTING, CI/CD & OBSERVABILITY
Unit tests (Vitest) >= 80% coverage on domain and services; integration tests with Testcontainers (Postgres, Redis, Meilisearch); API contract tests against the OpenAPI spec; Playwright E2E with axe accessibility checks for: sign-up -> buy course via M-Pesa sandbox/mock -> complete lessons + quiz -> certificate issued -> public verify shows VALID; instructor creates course -> submits -> admin approves -> appears in catalogue and search; community post -> 3 reports -> hidden -> moderator restores. Lighthouse CI budgets; k6 load test (500 concurrent learners, p95 API < 300 ms with warm cache, zero errors). GitHub Actions: lint, typecheck, test, build, Docker images, migrate + deploy to staging on main, production on version tag with manual approval. Health (/health) and readiness (/ready) endpoints; OpenTelemetry traces across web SSR -> api -> worker; Sentry on web and api; structured logs; dashboards and alerts for error rate, latency, queue depth and payment failures.

# 12. PHASES (deliver in order; after each, summarise what was built and how to run it)
1. Monorepo, tooling, CI, docker compose, design system, upgraded TanStack Start app with all public pages pixel-matched, served from seeded Postgres via the API, with caching.
2. Auth (OTP, email, Google), roles, account page, real dashboard.
3. Commerce: orders, M-Pesa STK Push, cards/Airtel, coupons, receipts, refunds, reconciliation.
4. Course player with all lesson types, completion rules, progress, notes, goals, offline mode.
5. Certificates: issuance, signing, PDF, verify page, revocation, LinkedIn/Open Badges.
6. Instructor studio, admin review queue, versioning, analytics, payouts.
7. Community + moderation; notifications (email/SMS/WhatsApp) + nudges.
8. Organisations/seats, gamification, recommendations, Kiswahili + French, articles CMS.
9. Hardening: security review, load test, accessibility audit, runbooks and README.

# ACCEPTANCE CRITERIA
No sample, simulated or persona-picker behaviour remains. Refreshing any page never loses state. One session covers all roles. All counts, durations and prices are computed from data. Every certificate code resolves to the correct holder and verifies cryptographically. Catalogue state is fully reflected in the URL. All E2E flows pass on a throttled 3G profile, and the app meets WCAG 2.2 AA.
```
