# CENTOP Academy — Teardown & Build Prompt

Dec 1, 2026 · @Dnjau

## Contents

1. Summary
2. Module-by-module breakdown
3. Design system
4. Bugs and limitations found during testing
5. Improvements borrowed from other learning platforms
6. The build prompt (main prompt, sections 0–12 + acceptance criteria)
7. Add-on prompt v3
   - Part A: quizzes, unlock rules, certificate settings, course builder UX (A1–A10)
   - Part B: self-hosted file storage on SeaweedFS / Garage (B1–B13)
   - Part C: instructor enrolment, commission, payouts and earnings dashboards (C1–C9)
8. Course builder reference code (course-builder.css + course-builder.js)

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

| Route                                | Module                         | What it does                                                                                                                                                                                                                                                                                              | How it works today                                                                                                                                        |
| ------------------------------------ | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                  | Home                           | Hero, stats strip (2,400+ learners, 6 courses, 1,180 certificates, 18 countries), 3 featured courses, "Our story", instructor cards, partner logos, testimonial, 3 field-note articles, newsletter form, footer                                                                                           | Static sections; numbers and articles hard-coded; article links go nowhere; newsletter does nothing                                                       |
| `/courses`                           | Catalogue                      | Keyword search + 6 filters: learning path, format (self-paced / live / hybrid), price (free / paid), level, language, duration; result count; empty state with Clear filters                                                                                                                              | Client-side filtering of an in-memory array; filters not reflected in the URL, so results can't be shared or bookmarked                                   |
| `/courses/:slug`                     | Course detail                  | Breadcrumb, rating + learner count, instructor link, 6-image gallery, outcomes, "useful details" (time, format, level, language, credential), audience, module accordion with lesson durations and a Preview tag, review, FAQ accordion, sticky enroll card, related courses; 404 state for unknown slugs | Static data; per-page `<title>` and meta description set; no JSON-LD                                                                                      |
| `/checkout/:slug`                    | Checkout                       | Pick persona if signed out → order summary (fee, KES, total) → Mobile money / Card toggle → Simulate payment or Simulate failure → success panel with Start learning                                                                                                                                      | No gateway; state machine of idle → failed / confirmed, enrollment held in memory                                                                         |
| `/learn/:slug`                       | Course player                  | Lesson title, type + duration, image, body, "Bring the idea into practice" checklist, field-note textarea, Previous / Complete lesson / Next, sidebar outline with % progress; at 100% shows View certificate                                                                                             | Every lesson uses the same template text; any lesson can be opened out of order; notes are not saved; reading lessons only (no video, quiz or assignment) |
| `/dashboard`                         | My learning                    | Persona picker → welcome, 3 KPIs (enrolled, lessons done, goals), course cards with progress + "Up next", All / In progress / Completed tabs, 3 milestone goals                                                                                                                                           | Hard-coded per persona; goals are not editable                                                                                                            |
| `/certificates`                      | My certificates                | Card per completed course with ID and View & verify                                                                                                                                                                                                                                                       | Generated in memory on completion                                                                                                                         |
| `/verify`, `/verify/:id`             | Public verification            | ID lookup → certificate render (name, course, ID) with Print / save PDF, Copy link, View course; "not found" state                                                                                                                                                                                        | Looks up a fixed sample list; no issue date, QR code or signature                                                                                         |
| `/community`                         | Discussion board               | Topic chips, search, threads with replies, persona picker to post/reply, new-post form (topic, title ≤140 chars, body)                                                                                                                                                                                    | In-memory list; new posts appear at the top until refresh; no moderation, voting or notifications                                                         |
| `/instructors`, `/instructors/:slug` | Instructor directory + profile | 6 instructor cards with tags → profile with bio, tags, their courses                                                                                                                                                                                                                                      | Static                                                                                                                                                    |
| `/teach`                             | Instructor studio              | Pick instructor persona → 4-step guide → form: title, category, format, price (KSh, 0 = free), modules with lesson titles → "Your drafts" list                                                                                                                                                            | Drafts kept in memory; never reach the catalogue; no lesson content, media, description, review or publish step                                           |

Cross-cutting: a secondary nav (My learning, Certificates, Verify, Community, Instructors, Instructor studio) appears on signed-in areas; a "Sample content" badge marks every page; a mobile menu button exists.

## Design system

Warm, editorial, earthy: cream paper background, deep forest-green primary, ochre/terracotta accents, big tight-tracked headlines with one word set in a serif italic-green ("grow **everywhere.**", "Find your **next thing.**").

| Token                  | Value (OKLCH, as read from the live CSS) | Use                                                        |
| ---------------------- | ---------------------------------------- | ---------------------------------------------------------- |
| `--background`         | `oklch(98.7% .008 92)`                   | Cream page                                                 |
| `--foreground`         | `oklch(23.7% .026 162)`                  | Near-black green text                                      |
| `--primary`            | `oklch(37% .076 151)`                    | Forest green buttons, links                                |
| `--primary-foreground` | `oklch(99.1% .003 89)`                   | Text on primary                                            |
| `--secondary`          | `oklch(95% .028 133)`                    | Pale sage panels, hero band on /courses                    |
| `--accent`             | `oklch(93.7% .046 80)`                   | Sand / ochre highlights (the "Learn with purpose" sticker) |
| `--muted`              | `oklch(96.4% .012 84)`                   | Section backgrounds                                        |
| `--border`             | `oklch(90% .018 101)`                    | Hairlines                                                  |
| `--card`               | `oklch(99.8% .003 90)`                   | Cards                                                      |
| `--ring`               | `oklch(52% .07 151)`                     | Focus ring                                                 |
| `--radius`             | `0.625rem`                               | Cards, inputs, buttons                                     |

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

| #   | Improvement                                                                                                                                          | Pattern seen in                          | Why it matters for CENTOP                                   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------- |
| 1   | M-Pesa STK push + Airtel Money, card via Paystack/Flutterwave, pay-in-instalments, scholarships/sponsor codes                                        | Regional ed-tech, Udemy coupons          | Most learners pay by phone; NGOs and co-ops sponsor cohorts |
| 2   | Low-bandwidth mode: PWA offline lessons, adaptive video (HLS 240p–1080p), audio-only lessons, data-saver toggle                                      | Khan Academy Lite, Kolibri               | Rural connectivity and data cost                            |
| 3   | SMS / WhatsApp / USSD lesson nudges and micro-lessons                                                                                                | Eneza Education, M-Shule                 | Reaches feature-phone users; boosts completion              |
| 4   | Lesson types: video, audio, reading, quiz (auto-graded), assignment (peer or instructor graded), field-task with photo upload, live session          | Coursera, edX                            | Real assessment makes the certificate meaningful            |
| 5   | Completion rules + prerequisites (watch ≥ 80%, pass quiz ≥ 70%, submit field note)                                                                   | Coursera, Moodle                         | Stops one-click completion                                  |
| 6   | Verifiable certificates: unique ID, issue date, QR, signed hash, revocation, LinkedIn add, Open Badges 3.0                                           | Coursera, Credly                         | Employers and funders can trust them                        |
| 7   | Cohorts and live sessions with calendar, Zoom/Meet links, recordings                                                                                 | Maven, Coursera                          | "Live" and "Hybrid" formats already exist in filters        |
| 8   | Streaks, XP, weekly goals, reminders                                                                                                                 | Duolingo                                 | Habit-forming; the dashboard already has "goals"            |
| 9   | Course-level Q&A tied to lessons, upvotes, instructor-answered badge, moderation, reports                                                            | Udemy Q&A, Stack Overflow                | Community today is a flat list                              |
| 10  | Instructor studio: rich lesson editor, media upload, quiz builder, drip schedule, preview-as-learner, submit-for-review, revenue + learner analytics | Teachable, Kajabi, Udemy                 | Today it only stores titles                                 |
| 11  | Admin console: approve courses, manage users, refunds, payouts, content flags, platform analytics                                                    | Moodle, Thinkific                        | Missing role entirely                                       |
| 12  | Multilingual UI + content (English, Kiswahili, French, Amharic), subtitles                                                                           | edX, Coursera                            | Language filter exists but has one option                   |
| 13  | Search with typo tolerance and facets in the URL                                                                                                     | Algolia/Meilisearch on most platforms    | "farmng" should still find farming                          |
| 14  | Organisation accounts: co-ops, NGOs, SACCOs buy seats and track their members                                                                        | Coursera for Business, LinkedIn Learning | B2B revenue line; matches "Partner with us"                 |
| 15  | Recommendations: "because you finished X", learning paths across courses                                                                             | Coursera, LinkedIn Learning              | Grows enrollments per learner                               |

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
- Data & infra: PostgreSQL 17+, Redis 7.4+/8, Meilisearch (search), self-hosted S3-compatible object storage on SeaweedFS (Garage as alternative) behind one storage interface (quarantine/private/public buckets, metadata, a token-checked file gateway, entitlement-checked access, replication and nightly backups; full spec in the add-on prompt Part B), FFmpeg worker for HLS video (Cloudflare Stream or Mux optional), Cloudflare CDN in front of web and media.
- Integrations: M-Pesa Daraja (STK Push + callbacks + transaction status query), Paystack or Flutterwave (cards, Airtel Money), Africa's Talking (SMS OTP, SMS nudges, USSD), WhatsApp Business Cloud API (nudges), Resend or AWS SES (email), Google OAuth, Sentry, OpenTelemetry -> Grafana/Tempo/Loki.
- Deployment: Docker images for web, api, worker, file-gateway; docker compose for local (web, api, worker, postgres, redis, meilisearch, seaweedfs, clamav, mailpit); staging + production on a container platform (Fly.io, Render, AWS ECS or Kubernetes) with managed Postgres and Redis.

# 2. DESIGN SYSTEM (match exactly)

CSS variables (OKLCH): --background 98.7% .008 92; --foreground 23.7% .026 162; --primary 37% .076 151; --primary-foreground 99.1% .003 89; --secondary 95% .028 133; --accent 93.7% .046 80; --muted 96.4% .012 84; --border 90% .018 101; --card 99.8% .003 90; --ring 52% .07 151; --radius 0.625rem. Add a terracotta token for badges/warnings (~ oklch(62% .13 45)) and dark-mode equivalents for every token.
Fonts (self-hosted, font-display: swap, latin subset): Plus Jakarta Sans for headings (h1 ~65px desktop, weight 730, tight tracking), DM Sans for body, a serif display face for the single green accent word in headlines (e.g. "Good ideas grow _everywhere._", "Find your _next thing._").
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
/teach (Instructor studio): my courses with status; course editor (details, outcomes, audience, pricing in KES + optional USD, media), drag-and-drop curriculum builder (Add module, Add lesson, reorder, duplicate, delete with confirm), per-module and per-lesson Unlock rules (see section 4.1 and workflow G), compact outline rows with mini titles and a side-sheet lesson editor per type (rich text via Tiptap), inline quiz question builder, per-course certificate setting chosen by the instructor (automatic / instructor approval / none), rubric builder, drip schedule, preview-as-learner, submit for review; an Approvals inbox listing learners waiting for instructor sign-off (approve / reject with note, bulk approve); analytics (enrolments, completion funnel, quiz item stats); /teach/earnings dashboard (net sales, platform commission at the instructor's rate, earnings, on hold, next payout, statements, payouts; full spec in the add-on prompt Part C).
/admin: instructor enrolment (invite or promote, set commission % and payout frequency daily/weekly/monthly, terms history), finance dashboard (sales, commission revenue, statements to approve, payouts, exports), course review queue (approve / request changes with notes), users & roles, orders & refunds, payouts, coupons, moderation queue, certificate revocation, site content (home stats override, articles, partners), audit log viewer, queue dashboard (Bull Board).
/org: org admins buy seats, invite members by phone/email, assign courses, view progress, export CSV.
/account: profile, legal name for certificates, language, notification preferences (email/SMS/WhatsApp), data-saver toggle, connected logins, active sessions, download my data, delete account.
/articles, /articles/$slug: "Field notes" blog stored in Postgres (MDX body), managed in /admin.
/sign-in, /sign-up, /verify-otp, /forgot-password, /reset-password, plus 404 and 500 pages in the brand style.

# 4.1 INSTRUCTOR STUDIO: COURSE BUILDER (detailed spec; build exactly this)

Three tabs at the top of the builder: Build | Approvals (N pending) | Preview as learner.
Design principle: the outline is for STRUCTURE (what, in which order, what is locked); DETAILS are edited one item at a time in a side sheet (progressive disclosure). Every row has a mini title, and every input has a visible label (never placeholder-only).
Build tab:

- Course settings card (top of the Build tab, collapsible, mini title "COURSE SETTINGS"): title, category (Agriculture / Sustainability / Business skills), format (Self-paced / Live / Hybrid), price in KSh (0 = free, never negative), and a "Certificate" radio group chosen by the instructor: "Issue automatically when a learner completes the course" (default) | "I review and approve each certificate" | "No certificate"; plus optional "Minimum average quiz score for a certificate (%)". The choice also shows in the footer summary ("Certificate: automatic" / "Certificate: your approval" / "No certificate").
- Module card: mini title line in small uppercase ("MODULE 2 · 2 LESSONS · 20 MIN"), the module title below it (editable inline), lock chips, and only two visible controls: a drag handle and an "Edit" button; everything else (Unlock rule, Move up, Move down, Duplicate, Remove) sits in a "⋯" overflow menu. "+ Add lesson" at the bottom of each card; "+ Add module" below the last card. New modules start with one Reading lesson.
- Lesson row (compact, one line on desktop, two on mobile): mini title ("LESSON 2.1 · VIDEO · 12 MIN") above the lesson title, type icon, lock chips, a "Needs attention" dot with a count when the lesson has validation problems, then the drag handle, "Edit" and "⋯" (Unlock rule, Move up, Move down, Duplicate, Remove). Clicking the row or "Edit" opens the lesson's side sheet. Drag-and-drop reorder, with Move up/down in the menu as the keyboard and screen-reader alternative; moving a lesson past the top or bottom of its module moves it into the neighbouring module. Duplicate inserts a deep copy (new ids, "(copy)" suffix) directly below.
- Quick add: "+ Add lesson" shows an inline row with two labelled fields, "Lesson title" and "Type", and an Add button (Enter submits, focus stays for the next lesson); the new row then shows "Add details" so details can be filled later in the sheet.
- Side sheet (right-hand panel ~480px on desktop, full-screen on mobile; the outline stays visible behind it on desktop): heading "Lesson 2.1 · Edit details", labelled sections: Basics (title, type, duration in minutes, required for completion, free preview), Content (per type: rich text, video, audio, file, live session time and link, assignment brief), Resources (uploads), Completion rule, Unlock rule. Footer: Save and Cancel; Previous / Next item buttons to move through lessons without closing; unsaved-changes guard on close; Esc closes; focus is trapped inside and returns to the row on close. Modules use the same sheet (title, summary, drip days, unlock rule).
- Quiz lessons: the question builder stays INLINE under the quiz row (expand/collapse "Questions (2)"): questions (text + at least 2 options, add/remove option, a radio to mark the correct answer, remove question, "+ Add question"). Quiz settings (pass mark %, attempts, timer, etc.) live in the quiz lesson's side sheet.
- Remove never uses a browser dialog: it shows an inline confirm ("Remove 'Field practice' and its 2 lessons? Remove / Cancel").
- Unlock rule (opened from "⋯ > Unlock rule" or the sheet's Unlock rule section): checkboxes for Previous step complete; Pass a quiz (dropdown of quiz lessons placed EARLIER only, preselects the nearest one; min score %, defaulting to the quiz's pass mark); Instructor approval required; plus "Note to learners (optional)". Copy: "Every checked rule must be met before learners can open this module, and it applies to every lesson inside it."
- Active rules show as chips on the row ("Pass 'Soil basics quiz' · 70%", "Instructor approval", "Previous step complete"). Rule problems show as red warning chips and in the sheet: no quiz chosen; chosen quiz now comes after the item; chosen quiz removed or changed type; min score outside 1 to 100; "Previous step complete" on the very first item.
- Footer: "+ Add module", "Save draft course", and a live summary ("3 modules · 6 lessons · 54 min · 3 unlock rules · Certificate: your approval", correct plurals). Save validates and lists every problem in one alert box, each problem a link that opens the right sheet (missing course/module/lesson titles, empty modules, rule warnings, quizzes with no questions or blank question/option text); it saves only when the list is empty, then shows a success message and the draft in "Your drafts" with category, format, price, counts, certificate setting and number of unlock rules. Autosave drafts every 10 s in the real build.
  Approvals tab: pending requests first, each showing learner initials avatar, name, time, "Wants to unlock the lesson 'X' in Course Y" or "Completed Course Y and is waiting for a certificate", the instructor's own note to learners, an optional note field, Approve and Reject. Decided requests show an Approved/Rejected badge, the note and an Undo button. "Approve all N" appears when more than one request is pending.
  Preview as learner tab: instructor sees the course exactly as a learner would, with a sidebar (progress bar, "X of Y lessons complete · Z%", module headers with a lock icon when locked, lessons with check / lock / empty-circle icons and "· locked" label) and a main panel with Previous/Next. A locked item shows "This module/lesson is locked" plus every unmet reason ("Pass 'Soil basics quiz' with 70% or more (your best so far: 50%).", "Finish the previous lesson first.", "Needs your instructor's approval.", "Approval requested · waiting for your instructor.", "Your instructor declined: 'note'. You can ask again.") and the note to learners. Approval locks show "Request approval" / "Ask again" / a "Requested · waiting" badge. Quizzes are answerable in preview (score = correct / total, best score kept, pass unlocks dependent items immediately); finishing the course in preview shows the outcome for the chosen certificate setting. "Reset preview progress" clears preview data. Preview activity is never stored as real learner data.
  Accessibility: every icon button has an aria-label ("Edit lesson 2.1", "More actions for lesson 2.1"), the overflow menu is a keyboard-operable menu, the sheet is a labelled dialog, the rule panel is a labelled group, alerts use role=alert/status, all controls are keyboard reachable.
  Sample seed for the builder demo: course "Soil Health Starter" (certificate: "I review and approve each certificate"); Module 1 "Start with the soil" (Reading 8 min, Video 12 min, Quiz "Soil basics quiz" 5 min with 2 questions, pass 70%); Module 2 "Field practice" locked by passing that quiz at 70% (Reading "Mulching and cover crops", Assignment "Upload your soil test photo" locked by instructor approval with a note); Module 3 "Plan your season" locked by previous step complete; two pending approval requests (Joy Mwangi, Peter Otieno).

Core workflows:
A. Auth: phone OTP (Africa's Talking), email + password (Argon2id), or Google OAuth. The API issues a short-lived access JWT (15 min) and a rotating refresh token, both in httpOnly, Secure, SameSite=Lax cookies scoped to the parent domain (web at app.<domain>, api at api.<domain>). Refresh tokens stored hashed with a family id; reuse of a rotated token revokes the whole family. During SSR the web server forwards the incoming cookie to the API; never expose tokens to client JS. Email/phone verification, password reset, optional TOTP 2FA (required for instructor payouts and admins).
B. Enrolment & payment: POST /orders with Idempotency-Key -> Order PENDING -> initiate payment -> provider callback/webhook (verify signature / source IP, idempotent upsert of Payment by providerRef) -> on SUCCESS, in one DB transaction: Order PAID, Enrollment ACTIVE, outbox event `enrollment.created` -> worker sends receipt + welcome. STK not confirmed in 120 s -> worker calls the transaction-status API -> mark PAID/FAILED/EXPIRED. Admin refunds within the policy window reverse the enrollment.
C. Learning & certificates: video heartbeats every 15 s (buffered in Redis, flushed by the worker) update LessonProgress. A lesson is COMPLETE only when its completionRule passes (e.g. video >= 80% watched, quiz >= pass mark, assignment graded PASS, reading open >= N seconds). When all required lessons are complete: Enrollment COMPLETED -> branch on the course's certificateMode: AUTO issues the certificate immediately; INSTRUCTOR_APPROVAL creates a CertificateRequest (PENDING, with a snapshot of scores, submissions and notes) that appears in the instructor's Approvals inbox, where Approve issues it (Certificate.approvedById set, verify page shows "Approved by") and Reject returns a note the learner can act on before asking again; NONE marks the course complete with no certificate. An optional certificateMinScorePct (average of required quiz best scores) must be met in AUTO and INSTRUCTOR_APPROVAL modes. Instructors pick the mode in course settings; the public course page shows "Certificate of completion" or "Certificate after instructor review". The issued Certificate has a human code (format CTP-YYYY-XXXX-XXXX, Crockford base32, collision-checked), issue date, holder's legal name, course, hours, primary instructor, SHA-256 hash of the canonical payload signed with an Ed25519 server key, and a QR code linking to /verify/$code. The worker renders the PDF (Playwright print of a certificate route) to the private storage bucket, emails it, and exposes LinkedIn "Add to profile" + Open Badges 3.0 JSON. /verify/$code shows VALID, REVOKED (with reason and date) or NOT FOUND.
D. Course publishing: DRAFT -> IN_REVIEW -> CHANGES_REQUESTED -> IN_REVIEW -> PUBLISHED -> ARCHIVED. Publishing snapshots a CourseVersion; edits to a published course create a new draft version; learners stay on the version they enrolled in unless an admin migrates them. Publishing triggers search re-index and cache purge.
E. Community moderation: spam/profanity check on create, 3 distinct reports auto-hide pending review, moderator actions written to the audit log, users notified of outcomes.
F. Nudges: daily cron finds learners inactive 3/7/14 days and sends email/SMS/WhatsApp per preferences; quiet hours 21:00-07:00 in each user's timezone (default Africa/Nairobi); one-click unsubscribe.
G. Unlock rules (gating): every module and every lesson can have zero or more Gates, ALL of which must pass before the learner can open it. Gate types: PREVIOUS_COMPLETE (the item before it is complete), QUIZ_PASS (a chosen quiz lesson that comes EARLIER in the course is passed at >= minScorePct, default = that quiz's pass mark), INSTRUCTOR_APPROVAL (a course instructor signs off). Studio UI: each module card and lesson row shows a lock chip; clicking it opens an "Unlock rule" panel with checkboxes for the three types, a quiz picker (only earlier quiz lessons; validate no forward or circular references), a min-score field and an optional note to learners ("Bring your soil test photo to the session"). A module gate locks every lesson inside it. Learner UI: locked items show a lock icon and the exact reason ("Pass 'Soil basics quiz' with 70% to unlock", "Waiting for instructor approval"); an INSTRUCTOR_APPROVAL gate shows a "Request approval" button that creates an UnlockRequest (PENDING) and notifies the course instructors; approval or rejection (with note) notifies the learner by in-app + email/SMS and unlocks instantly via SSE. Gate checks run in the API on every lesson read and progress write (never trust the client); evaluated gate state per enrollment is cached in Redis `gate:{enrollmentId}` and invalidated when a quiz attempt passes, an approval is decided or the course version changes. Changing gates on a published course creates a new version; existing approvals carry over by gate id.

# 5. DATA MODEL (Prisma; UUIDv7 ids; createdAt/updatedAt on every table; deletedAt soft delete where noted; money as integer minor units + ISO currency)

User(id, email? UNIQUE, phone? UNIQUE (E.164, encrypted at rest + hashed lookup column), passwordHash?, name, legalName?, avatarUrl, locale, country, timezone, dataSaver, emailVerifiedAt, phoneVerifiedAt, twoFactorSecret?, deletedAt)
UserRole(userId, role) PK(userId, role)
RefreshToken(id, userId, familyId, tokenHash, userAgent, ip, expiresAt, revokedAt)
OAuthAccount(userId, provider, providerUserId) UNIQUE(provider, providerUserId)
Consent(id, userId, kind, version, grantedAt, withdrawnAt)
InstructorProfile(userId PK, slug UNIQUE, headline, bio, expertiseTags[], status, payoutMethod, payoutPhone, verifiedAt) | InstructorAgreement(id, instructorId, commissionBps, payoutFrequency[DAILY|WEEKLY|MONTHLY], effectiveFrom, effectiveTo?) | EarningEntry, Statement, PlatformSettings (see add-on Part C)
Organization(id, name, type[COOP|NGO|SACCO|COMPANY], seatsPurchased) | OrgMember(orgId, userId, role) | SeatAssignment(orgId, userId, courseId)
Category(id, slug UNIQUE, name) | Tag(id, slug UNIQUE)
Course(id, slug UNIQUE, title, subtitle, description, categoryId, level[INTRO|INTERMEDIATE|ADVANCED], format[SELF_PACED|LIVE|HYBRID], language, priceMinor, currency, isFree, status, outcomes[], audience, thumbnailUrl, publishedVersionId?, certificateMode[AUTO|INSTRUCTOR_APPROVAL|NONE] default AUTO, certificateMinScorePct?, ratingAvg, ratingCount, enrollmentCount, durationMinutes (derived), lessonCount (derived), deletedAt)
CourseInstructor(courseId, userId, isPrimary, revenueSharePct)
CourseVersion(id, courseId, version, snapshot JSONB, publishedAt) UNIQUE(courseId, version)
Module(id, courseVersionId, position, title, summary?, dripDaysAfterEnroll?)
Lesson(id, moduleId, position, title, type[VIDEO|AUDIO|READING|QUIZ|ASSIGNMENT|FIELD_TASK|LIVE], durationMinutes, isPreview, isRequired, completionRule JSONB, content JSONB, videoAssetId?, dripDaysAfterEnroll?)
Gate(id, targetType[MODULE|LESSON], moduleId?, lessonId?, type[PREVIOUS_COMPLETE|QUIZ_PASS|INSTRUCTOR_APPROVAL], quizId?, minScorePct?, learnerNote?, position) CHECK exactly one of moduleId/lessonId
UnlockRequest(id, gateId, enrollmentId, status[PENDING|APPROVED|REJECTED], learnerMessage?, decidedById?, decidedAt?, decisionNote?) UNIQUE(gateId, enrollmentId)
Resource(id, lessonId, fileKey, name, sizeBytes, mime)
Quiz(id, lessonId UNIQUE, passMarkPct, maxAttempts, shuffle) | Question(id, quizId, type[SINGLE|MULTI|TRUE_FALSE|SHORT], prompt, options JSONB, answer JSONB, explanation, position)
QuizAttempt(id, quizId, userId, answers JSONB, scorePct, passed, startedAt, submittedAt)
Rubric(id, lessonId UNIQUE, criteria JSONB) | AssignmentSubmission(id, lessonId, userId, text, fileKeys[], status[SUBMITTED|PASS|RESUBMIT], grade, feedback, gradedById, gradedAt)
LiveSession(id, lessonId, startsAt, endsAt, joinUrl, recordingUrl)
Order(id, userId, courseId, orgId?, amountMinor, currency, couponId?, status[PENDING|PAID|FAILED|EXPIRED|REFUNDED], idempotencyKey UNIQUE)
Payment(id, orderId, provider[MPESA|PAYSTACK|FLUTTERWAVE], providerRef UNIQUE, phoneHash?, amountMinor, status, rawPayload JSONB, receivedAt)
Refund(id, paymentId, amountMinor, reason, status, processedById) | Coupon(id, code UNIQUE, pctOff?, amountOffMinor?, maxUses, usedCount, expiresAt, courseId?, sponsorOrgId?)
Payout(id, instructorId, statementId, periodStart, periodEnd, amountMinor, method, status, providerRef)
Enrollment(id, userId, courseId, courseVersionId, source[PURCHASE|FREE|ORG|COUPON], status[ACTIVE|COMPLETED|REFUNDED|EXPIRED], enrolledAt, completedAt, lastLessonId) UNIQUE(userId, courseId)
LessonProgress(enrollmentId, lessonId, status[NOT_STARTED|IN_PROGRESS|COMPLETE], positionSeconds, percentWatched, completedAt) PK(enrollmentId, lessonId)
Note(id, userId, lessonId, body) UNIQUE(userId, lessonId) | Goal(id, userId, courseId?, title, dueAt, doneAt)
Certificate(id, code UNIQUE, enrollmentId UNIQUE, userId, courseId, holderName, issuedAt, hoursCompleted, payloadHash, signature, pdfKey, issueMode[AUTO|APPROVED|ADMIN_OVERRIDE], approvedById?, revokedAt, revokeReason)
CertificateRequest(id, enrollmentId UNIQUE, status[PENDING|APPROVED|REJECTED], requestedAt, snapshot JSONB, decidedById?, decidedAt?, decisionNote?)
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

OWASP ASVS Level 2. Strict CSP with nonces, HSTS and secure headers on web and api; CSRF protection on cookie-authenticated mutations (double-submit token or Origin check); CORS allow-list; Zod validation + output encoding; rich text sanitised server-side before storage; short-lived signed gateway tokens for private media, uploads (pre-signed PUT with size/MIME limits + antivirus scan job) and certificate PDFs; webhook signature/IP verification; secrets only via environment + a secret manager, validated at boot; phone numbers encrypted at rest; no PII in logs; audit log for every admin/moderator action; Dependabot, `pnpm audit` and CodeQL in CI. Kenya Data Protection Act 2019: consent records, privacy policy, cookie consent (non-essential off by default), data export within 30 days, account deletion with anonymisation of community content.

# 10. CODING STANDARDS

- TypeScript strict (`noUncheckedIndexedAccess`, no `any`, no non-null assertions without a comment); ESLint (typescript-eslint strict-type-checked, import order, react-hooks, jsx-a11y) + Prettier; Conventional Commits; Husky + lint-staged; PRs need green CI and one review.
- API: one NestJS module per bounded context. Layering: controller (HTTP mapping only) -> application service (use cases, transactions) -> repository (Prisma) -> domain (pure logic, e.g. completion rules, pricing). No Prisma calls in controllers; no HTTP types in services. Typed domain errors mapped to problem+json in one global exception filter. Domain events via the outbox table so they are never lost.
- Web: feature folders (`src/features/catalog`, `player`, `checkout`, `community`, `studio`, `admin`, ...) each with components, hooks, queries and tests; routes stay thin (loader + layout); server state only via TanStack Query hooks from the generated client; design tokens only (no hard-coded colours or spacing); all user-facing copy in Paraglide message files; no business rules duplicated from the API.
- General: SOLID, small pure functions, early returns, descriptive names, TSDoc on exported functions, comments explain why not what. Config validated with Zod at startup (12-factor). Every schema change is a Prisma migration; no manual DB edits. Feature flags for risky releases.
- Folder layout:
  apps/web/src/{routes,features,components,lib,styles,i18n}
  apps/api/src/{modules/<context>/{controllers,services,repositories,domain,dto},common,config,main.ts}
  apps/worker/src/{processors,crons,main.ts}
  apps/file-gateway/src (token-checked file streaming; see add-on Part B)
  packages/{contracts,db,ui,config}
- Provide `.env.example` listing: DATABASE_URL, REDIS_URL, MEILI_URL, MEILI_KEY, JWT keys, CERT_SIGNING_KEY, STORAGE_BACKEND (seaweedfs|garage), STORAGE_ENDPOINT, STORAGE_REGION, STORAGE_* access keys and bucket names, BACKUP__, FILE_GATEWAY_URL, FILE_TOKEN_KEYS, VIDEO_PROVIDER, CLAMAV_HOST, MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY, MPESA_CALLBACK_URL, PAYSTACK_SECRET (or FLW__), AT_USERNAME, AT_API_KEY, WHATSAPP__, EMAIL__, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, SENTRY_DSN, OTEL_EXPORTER_OTLP_ENDPOINT, CLOUDFLARE_API_TOKEN, APP_URL, API_URL.

# 11. TESTING, CI/CD & OBSERVABILITY

Unit tests (Vitest) >= 80% coverage on domain and services; integration tests with Testcontainers (Postgres, Redis, Meilisearch); API contract tests against the OpenAPI spec; Playwright E2E with axe accessibility checks for: sign-up -> buy course via M-Pesa sandbox/mock -> complete lessons + quiz -> certificate issued -> public verify shows VALID; instructor creates course -> submits -> admin approves -> appears in catalogue and search; community post -> 3 reports -> hidden -> moderator restores; gating: instructor locks a module behind a quiz at 70% and a lesson behind approval -> learner sees both locks with reasons -> fails quiz (still locked, best score shown) -> passes quiz (module opens) -> requests approval -> instructor rejects with note (learner sees note, can ask again) -> instructor approves (lesson opens live via SSE); builder validation: moving the quiz below the item it unlocks shows the warning and blocks Save. Lighthouse CI budgets; k6 load test (500 concurrent learners, p95 API < 300 ms with warm cache, zero errors). GitHub Actions: lint, typecheck, test, build, Docker images, migrate + deploy to staging on main, production on version tag with manual approval. Health (/health) and readiness (/ready) endpoints; OpenTelemetry traces across web SSR -> api -> worker; Sentry on web and api; structured logs; dashboards and alerts for error rate, latency, queue depth and payment failures.

# 12. PHASES (deliver in order; after each, summarise what was built and how to run it)

1. Monorepo, tooling, CI, docker compose, design system, upgraded TanStack Start app with all public pages pixel-matched, served from seeded Postgres via the API, with caching.
2. Auth (OTP, email, Google), roles, account page, real dashboard.
3. Commerce: orders, M-Pesa STK Push, cards/Airtel, coupons, receipts, refunds, reconciliation.
4. Course player with all lesson types, completion rules, progress, notes, goals, offline mode.
5. Certificates: issuance, signing, PDF, verify page, revocation, LinkedIn/Open Badges.
6. Instructor studio, admin review queue, versioning, analytics; instructor enrolment, commission, settlements, payouts and earnings dashboards.
7. Community + moderation; notifications (email/SMS/WhatsApp) + nudges.
8. Organisations/seats, gamification, recommendations, Kiswahili + French, articles CMS.
9. Hardening: security review, load test, accessibility audit, runbooks and README.

# ACCEPTANCE CRITERIA

No sample, simulated or persona-picker behaviour remains. Refreshing any page never loses state. One session covers all roles. All counts, durations and prices are computed from data. Every certificate code resolves to the correct holder and verifies cryptographically. Catalogue state is fully reflected in the URL. All E2E flows pass on a throttled 3G profile, and the app meets WCAG 2.2 AA.
```

## Add-on prompt v3: quizzes, unlock rules, certificates, file storage, instructor earnings

Use this if you already started building from the main prompt. It has three parts, which you can paste as one follow-up or one part at a time, in order:

- **Part A:** quizzes, unlock rules and certificate settings, plus a cleaner course builder (compact rows with mini titles, details edited in a side panel).
- **Part B:** self-hosted S3-compatible file storage on SeaweedFS (Garage as the supported lighter alternative), with metadata and access that ends when a course is deactivated or a learner's access runs out.
- **Part C:** admin enrols instructors, sets each one's platform commission and payout frequency (daily, weekly or monthly), with earnings dashboards for instructors and admins.

It assumes the monorepo, NestJS API, TanStack Start web app, Prisma and Redis already exist, and it changes only what is listed.

```markdown
# CHANGE REQUEST v3: Part A (assessments, unlock rules, certificate settings, builder UX) + Part B (self-hosted S3-compatible file storage on SeaweedFS / Garage) + Part C (instructor enrolment, commission, payouts, earnings dashboards)

You are continuing work on the CENTOP ACADEMY codebase built from the main prompt (pnpm + Turborepo monorepo; apps/web = TanStack Start; apps/api = NestJS + Prisma; apps/worker = BullMQ; packages/contracts = shared Zod). Implement Part A, then Part B, then Part C, each as a vertical slice. Part B's entitlement check also guards Part A's lesson, quiz and certificate endpoints; Part C uses the Order/Payment/Refund tables from the main prompt. Follow the existing coding standards (strict TS, controller -> service -> repository -> domain layering, Zod contracts, outbox events, problem+json errors, design tokens only, i18n messages, a11y labels). Do not rewrite unrelated code. Deliver per part: Prisma migration, API, worker jobs, web UI, seed update, tests, and a short CHANGELOG entry.

# PART A: ASSESSMENTS, UNLOCK RULES, CERTIFICATE SETTINGS AND BUILDER UX

## A1. Data model (new migration)

- Course: add `certificateMode` enum [AUTO | INSTRUCTOR_APPROVAL | NONE] default AUTO, set by the course's instructor; add `certificateMinScorePct` Int? (optional: average of required quiz best scores must reach this before a certificate can be issued or requested).
- Module: add `summary` String?, `dripDaysAfterEnroll` Int?.
- Lesson: remove `prerequisiteLessonId` if present (replaced by Gate).
- Quiz(id, lessonId UNIQUE, passMarkPct Int default 70, maxAttempts Int? (null = unlimited), cooldownMinutes Int default 0, timeLimitMinutes Int?, shuffleQuestions Bool, shuffleOptions Bool, questionsPerAttempt Int? (null = all; else random draw from the bank), revealAnswers enum [NEVER | AFTER_PASS | AFTER_EACH_ATTEMPT | AFTER_FINAL_ATTEMPT]).
- Question(id, quizId, position, type [SINGLE | MULTI | TRUE_FALSE | SHORT_TEXT], prompt, options Json (array of {id, text}), correct Json (option ids, or accepted answers for SHORT_TEXT, case/space-insensitive), points Int default 1, explanation String?).
- QuizAttempt(id, quizId, enrollmentId, questionIds Json (the drawn set and order), startedAt, expiresAt?, submittedAt?, answers Json?, scorePct Int?, passed Bool?, attemptNo Int). Index (quizId, enrollmentId).
- Gate(id, targetType [MODULE | LESSON], moduleId?, lessonId?, type [PREVIOUS_COMPLETE | QUIZ_PASS | INSTRUCTOR_APPROVAL], quizId?, minScorePct?, learnerNote?, position). DB CHECK: exactly one of moduleId / lessonId. All gates on a target must pass (AND).
- UnlockRequest(id, gateId, enrollmentId, status [PENDING | APPROVED | REJECTED], learnerMessage?, decidedById?, decidedAt?, decisionNote?) UNIQUE(gateId, enrollmentId).
- CertificateRequest(id, enrollmentId UNIQUE, status [PENDING | APPROVED | REJECTED], requestedAt, decidedById?, decidedAt?, decisionNote?, snapshot Json (scores, submissions, notes at request time)).
- Certificate: add `approvedById` String? (set when issued via approval) and `issueMode` [AUTO | APPROVED | ADMIN_OVERRIDE].

## A2. Domain rules (pure functions in apps/api/src/modules/learning/domain, 100% unit-tested)

- `evaluateGates(enrollment, target)` -> { unlocked: boolean, reasons: Reason[] } where Reason = { code: PREVIOUS_INCOMPLETE | QUIZ_NOT_PASSED | APPROVAL_NEEDED | APPROVAL_PENDING | APPROVAL_REJECTED | DRIP_WAIT, message, quizId?, bestScore?, requiredScore?, gateId?, decisionNote?, availableAt? }. A lesson is unlocked only if its module AND the lesson itself pass. PREVIOUS_COMPLETE on a module = every required lesson of the previous module complete; on a lesson = the previous required lesson in course order complete.
- QUIZ_PASS uses the learner's BEST submitted score on that quiz >= minScorePct (default = the quiz's pass mark).
- Builder validation `validateCurriculum(courseVersion)` returns errors, each with the id of the item it belongs to (so the UI can mark the row and open its sheet): quiz gate with no quiz; quiz not placed before the target; quiz removed or not type QUIZ; min score outside 1-100; PREVIOUS_COMPLETE on the first item; quiz with no questions; question with blank prompt/options or no correct answer; fewer than 2 options for SINGLE/MULTI; certificateMinScorePct set while the course has no required quiz. Submit-for-review and publish are blocked while errors exist.
- Grading is server-side only: SINGLE/TRUE_FALSE all-or-nothing; MULTI full points only for the exact set; SHORT_TEXT matches any accepted answer after trim, lowercase and whitespace collapse. scorePct = round(points earned / points available x 100).
- Course completion = all required lessons COMPLETE (a QUIZ lesson is complete when passed). Then by `certificateMode`: AUTO -> issue the certificate immediately (if certificateMinScorePct is met, else show what is missing); INSTRUCTOR_APPROVAL -> create CertificateRequest PENDING with a snapshot; NONE -> mark completed, no certificate. A rejected request can be re-requested after the learner changes something (new quiz attempt or submission) or after 24 h.
- Changing certificateMode: only the course's instructors (or an admin acting on their behalf, audit-logged) can change it. On a published course it creates a new CourseVersion; learners keep the mode of the version they enrolled in. Switching from INSTRUCTOR_APPROVAL to AUTO with pending requests asks the instructor: "Issue the N pending certificates now" or "Keep reviewing them".
- Changing gates or quizzes on a published course creates a new CourseVersion; learners keep the version they enrolled in; existing approvals carry over by gate id.

## A3. API (add to /api/v1; Zod in packages/contracts; OpenAPI updated)

Studio (instructor owns course, or admin):

- PUT /studio/courses/:id/curriculum: bulk save of modules, lessons, quizzes, questions, gates (one transaction, optimistic concurrency via `version` field -> 409 on conflict); returns validation errors without saving if any.
- PATCH /studio/courses/:id/lessons/:lessonId and /modules/:moduleId: save one item from the side sheet (same validation, same optimistic concurrency).
- PATCH /studio/courses/:id/settings: certificateMode, certificateMinScorePct and other course fields.
- GET /studio/approvals?type=unlock|certificate&status=pending (cursor paginated, counts per type in the response).
- POST /studio/approvals/unlock/:id/approve | /reject {note?}; POST /studio/approvals/certificate/:id/approve | /reject {note?}; POST /studio/approvals/unlock/approve-bulk {ids[]}; POST /studio/approvals/certificate/approve-bulk {ids[]}.
- GET /studio/courses/:id/preview-outline: same as the learner outline but computed for a throwaway preview state the instructor controls (no real records written).
  Learner (enrolled):
- GET /learn/:slug/outline -> modules + lessons with { status, locked, reasons[] } for the current user.
- GET /lessons/:id -> 403 problem+json code LESSON_LOCKED with reasons if locked (never return content of locked lessons).
- POST /quizzes/:id/attempts -> starts an attempt (checks lock, maxAttempts, cooldown); returns questions WITHOUT correct answers or explanations, in the drawn order; sets expiresAt if timed.
- POST /attempts/:id/submit {answers} -> grades server-side; rejects after expiresAt (+30 s grace); returns score, passed, attemptsLeft, nextAttemptAt, and answers/explanations only as allowed by revealAnswers.
- POST /gates/:gateId/requests {message?} -> creates or re-opens an UnlockRequest (idempotent; 409 if already pending).
- POST /enrollments/:id/certificate-request -> for INSTRUCTOR_APPROVAL courses after completion (also created automatically on completion).
- GET /enrollments/:id/certificate-status -> NOT_ELIGIBLE (with missing items) | PENDING | REJECTED (note) | ISSUED (code).
  Public: GET /courses/:slug includes `certificateMode` so the course page can show the right badge.

## A4. Events, worker and notifications

Outbox events: quiz.attempt.submitted, gate.unlock.requested, gate.unlock.decided, course.completed, certificate.requested, certificate.decided, certificate.issued, course.certificate_mode.changed. Worker: notify instructors of new requests (in-app + email, daily digest option); notify learners of decisions (in-app + email/SMS per prefs, including the instructor's note); issue certificate PDF on AUTO completion or approval; push live updates over SSE (learner's outline refreshes when a request is decided or a quiz is passed).

## A5. Redis

- `gate:{enrollmentId}` cached outline lock state, TTL 10 min; invalidate on quiz pass, request decision, lesson completion, course version change.
- `quiz:attempt:{attemptId}` active attempt (drawn questions, expiresAt), TTL = time limit + 5 min; the DB row is the source of truth.
- `approvals:count:{instructorId}` pending counts for the tab badge, TTL 60 s, invalidated on create/decide.
- Rate limits: attempt start 10/hour per user per quiz; unlock/certificate requests 5/hour per user.

## A6. Web UI

Instructor studio (/teach/courses/$id), course builder as in section 4.1 of the main prompt and EXACTLY as in the reference implementation (A10), with these UX rules:

- Outline = structure, side sheet = details (progressive disclosure). The outline never shows full edit forms for lessons.
- Mini titles on every row: modules show a small uppercase line "MODULE 2 · 2 LESSONS · 20 MIN" above the module title; lessons show "LESSON 2.1 · VIDEO · 12 MIN" above the lesson title. Mini titles are computed from data and update live. Every input anywhere in the builder and sheet has a visible label; placeholders are only examples.
- Row controls are reduced to a drag handle, "Edit" and a "⋯" menu (Unlock rule, Move up, Move down, Duplicate, Remove). Lock chips and a "Needs attention (2)" dot show state without opening anything.
- "+ Add lesson" is an inline quick-add (labelled "Lesson title" + "Type" + Add; Enter adds and keeps focus for the next). New rows show "Add details".
- Side sheet: right-hand panel (~480px desktop; full-screen on mobile) with sections Basics, Content, Resources, Completion rule, Unlock rule; Save / Cancel; Previous / Next item; unsaved-changes guard; Esc closes; focus trap and focus returns to the row. Modules use the same sheet.
- Quiz questions stay inline under the quiz row exactly as in the reference (expand/collapse "Questions (N)"; do NOT move them into the side sheet): question type picker, prompt, options with a correct-answer control (radio for SINGLE/TRUE_FALSE, checkboxes for MULTI, accepted-answers list for SHORT_TEXT), points, explanation, reorder/remove. Quiz settings (pass mark, attempts limit, cooldown, time limit, shuffle questions/options, questions per attempt, reveal answers) are in the quiz lesson's side sheet.
- Unlock rule panel as specified (Previous step complete; Pass a quiz with earlier-only picker + min score; Instructor approval required; note to learners) with warning chips.
- Certificate setting, chosen by the instructor in the "Course settings" card at the top of the Build tab (and in /teach/courses/$id/settings): radio group "Issue automatically when a learner completes the course" (default) | "I review and approve each certificate" | "No certificate", each with a one-line explanation of what learners will see; optional "Minimum average quiz score for a certificate (%)". The footer summary shows the choice. On a published course, changing it shows a confirm explaining that current learners keep their version's setting.
- Save validation alert lists every problem as a link that opens the right item's sheet.
- Public course page badge: "Certificate of completion" (AUTO) / "Certificate after instructor review" (INSTRUCTOR_APPROVAL) / no badge (NONE).
- Approvals inbox with two filters, Unlock requests and Certificate requests, each with counts. Certificate request cards show the learner, course, completion date, quiz best scores, assignment submissions and field notes (from the snapshot), with Approve / Reject + note, "Approve all N", and a link to the learner's progress.
  Learner (/learn and /dashboard):
- Outline shows locks and reasons from the API; locked lessons show the reason panel, the instructor's note, and "Request approval" / "Requested, waiting" / "Ask again" as in the main prompt.
- Quiz player: start screen (questions, pass mark, attempts left, time limit), one question per screen on mobile and all on desktop, progress indicator, countdown when timed (auto-submit at 0), review screen, result screen with score, pass/fail, attempts left / next attempt time, and answers/explanations per revealAnswers.
- Completion screen and dashboard card by certificate mode: AUTO -> "Your certificate is ready" (view, download, share); INSTRUCTOR_APPROVAL -> "Certificate under review by your instructor" (then approved -> ready, or rejected -> the instructor's note + what to do + "Ask again"); NONE -> "Course complete". If certificateMinScorePct is not met, show which quizzes to retake.
- Verify page shows "Approved by <instructor>" for approval-mode certificates.

## A7. Seed

"Soil Health Starter" (certificateMode INSTRUCTOR_APPROVAL) with Module 1 "Start with the soil" (Reading 8 min, Video 12 min, Quiz "Soil basics quiz" 2 questions, pass 70%), Module 2 "Field practice" gated by passing that quiz at 70% (Reading "Mulching and cover crops", Assignment "Upload your soil test photo" gated by instructor approval with a note), Module 3 "Plan your season" gated by previous step complete, two pending unlock requests (Joy Mwangi, Peter Otieno) and one pending certificate request. Set the existing six prototype courses to AUTO except "Start a Community Recycling Initiative" (INSTRUCTOR_APPROVAL).

## A8. Tests

- Unit: evaluateGates (every reason code, module + lesson combinations, drip), validateCurriculum (every error, each carrying its item id), grading for each question type, certificate decision by mode and min score, mode change with pending requests.
- Integration (Testcontainers): attempt limits, cooldown, timer expiry, correct answers never present in attempt-start payload, locked lesson returns 403 LESSON_LOCKED, bulk curriculum save and single-item save with 409 on stale version, cache invalidation on quiz pass and approval, only course instructors can change certificateMode.
- Playwright E2E: (1) gating: fail quiz -> still locked with best score shown -> pass -> module opens -> request approval -> instructor rejects with note -> learner sees note, asks again -> instructor approves -> lesson opens live; (2) AUTO course: complete -> certificate issued -> /verify shows VALID; (3) INSTRUCTOR_APPROVAL course: complete -> "under review" -> instructor approves -> certificate issued with "Approved by"; reject path shows note; (4) builder: quick-add 3 lessons with the keyboard -> open the sheet for one, edit details, Next to the following lesson, Esc returns focus to the row; moving the quiz below the item it unlocks shows the warning and blocks Save; clicking the problem in the alert opens the right sheet; (5) instructor switches a course from approval to automatic and issues pending certificates. Run axe on every new screen, including the open sheet and the "⋯" menu.

## A9. Acceptance criteria

No lesson content is ever returned for a locked lesson; quiz answers are never sent to the client before submission; every lock shows a human reason; every builder row has a mini title and every input a visible label; lesson details are edited in the side sheet, not inline (quiz questions excepted); instructors choose each course's certificate setting and see and clear all pending unlock and certificate requests from one inbox; certificate behaviour matches each course's certificateMode; all new tests pass in CI.

## A10. Reference implementation (approved design; attached after this prompt as `course-builder.css` and `course-builder.js`)

- The attached vanilla-JS prototype is the approved look and behaviour of the builder: Course settings card with the certificate choice, module cards and compact lesson rows with mini titles, drag handle + Edit + "⋯" menu, inline quick-add, the right-hand side sheet (Basics, Content, Quiz settings, Resources, Completion rule, Unlock rule, Previous/Next, unsaved-changes bar, Esc and focus trap), inline quiz questions, the sticky footer summary, the Save validation alert with links, the Approvals tab and the Preview tab.
- Port it to React in apps/web/src/features/studio/builder: one component per part (CourseSettingsCard, ModuleCard, LessonRow, RowMenu, QuickAddLesson, QuizQuestionsInline, LessonSheet with sections, UnlockRuleSection, BuilderFooter, ValidationAlert, ApprovalsTab, LearnerPreviewTab). Use shadcn/Radix primitives where they exist (Sheet for the side panel, DropdownMenu for "⋯", RadioGroup, Checkbox, Select, AlertDialog-style inline confirms) and dnd-kit for drag-and-drop with keyboard support. Keep the same labels, copy, mini-title format, aria-labels, keyboard behaviour and visual result; translate the `c2-*` classes into Tailwind + design tokens (no hard-coded colours except the warning hue, which becomes a `--warning` token).
- Replace the in-memory state with TanStack Query + the studio API (A3): autosave the outline every 10 s via PUT /curriculum, save the side sheet via PATCH /lessons/:id or /modules/:id, and use the server's validateCurriculum errors (each with its item id) for the "Needs attention" markers and the Save alert. The client-side checks in the reference stay as instant feedback only.
- Add a Playwright visual test comparing the ported builder against screenshots of the reference (desktop 1280px and mobile 390px).
  ON SEAWEEDFS (GARAGE AS ALTERNATIVE)
  Do NOT use AWS or any paid object-storage service. Files are stored on our own servers using SeaweedFS's S3 gateway (production default) or Garage (supported alternative). All storage goes through one `StoragePort` interface (in apps/api/src/modules/storage/domain) implemented by an `S3CompatibleAdapter` using @aws-sdk/client-s3 + @aws-sdk/s3-request-presigner with a configurable endpoint, region and path-style flag. Switching between SeaweedFS and Garage (or a hosted S3-compatible service later) is a config change, not a code change. Every file is an Asset row in Postgres, which is the source of truth for access; object metadata mirrors it. Access control is enforced by the app and the delivery edge, never by provider-specific bucket policy features, so it works on any provider.

## B1. Storage cluster and infrastructure

- Production default: SeaweedFS (Apache 2.0) with its S3 gateway. Topology: 3 master servers (Raft), at least 2 volume servers on separate hosts with replication `001` (one extra copy on another server; use `010` across racks/sites when available), 2 filer + S3 gateway instances behind the internal load balancer, filer metadata in the existing PostgreSQL (separate database `seaweedfs`) so it is backed up with the rest. Enable at-rest encryption (SeaweedFS volume data encryption, or LUKS-encrypted disks), TLS between components, and the S3 identity file with per-role keys.
- Supported alternative: Garage (AGPL, lightweight, built for geo-distributed small clusters): 3 nodes, replication factor 3, ideally in different locations. Garage has a smaller S3 feature set than SeaweedFS, which is fine because the app only uses the core calls below.
- Capability flags in config (`STORAGE_SUPPORTS_TAGGING`, `STORAGE_SUPPORTS_LIFECYCLE`, `STORAGE_SUPPORTS_EVENTS`): features that only some backends have are optional extras; the core flow works with plain S3 API calls (PutObject, presigned PUT, multipart, GetObject, HeadObject, CopyObject, DeleteObject, ListObjectsV2).
- Buckets per env: `centop-{env}-quarantine` (all uploads land here), `centop-{env}-private` (lesson media, resources, quiz images, submissions, certificate PDFs), `centop-{env}-public` (course thumbnails, instructor avatars, article covers, marketing images).
- The S3 endpoint is NOT exposed to the internet except for presigned uploads to the quarantine bucket (routed through the reverse proxy at upload.<domain> to the S3 gateway, quarantine bucket only). Private and public buckets are reachable only from the internal network. Separate access keys per role: api (presign quarantine uploads, HEAD, read metadata), worker (read quarantine, write private/public, delete quarantine), gateway (read-only on private and public). No key can list the private bucket except the worker's reconciliation job.
- Capacity and cost: size volume servers for 18 months of growth (estimate in docs/storage.md from course count x average video hours x renditions), alert at 70% disk use, add volume servers without downtime.
- Backups: nightly incremental copy of the private bucket to a second location (a second SeaweedFS/Garage cluster or any cheap S3-compatible target) using `weed filer.backup` (SeaweedFS) or rclone (Garage), encrypted with a key held outside the cluster; monthly restore test. Quarantine is never backed up.
- Infrastructure as code: Ansible (or Terraform + cloud-init) in /infra/storage provisions the hosts, SeaweedFS/Garage services (systemd or containers), buckets, keys and the reverse proxy. Local dev: a single-container SeaweedFS (`weed server -s3`) in docker compose, plus ClamAV. CI runs the storage integration suite against both SeaweedFS and Garage containers.
- CORS on the quarantine bucket only (set in the S3 gateway or reverse proxy): allow PUT from the app origins, expose ETag.
- Monitoring: SeaweedFS/Garage metrics scraped by Prometheus into the existing Grafana; alerts for disk usage, missing replicas, failed volume servers, gateway 5xx and backup failures.

## B2. Delivery edge (file gateway)

- Public bucket: served by the file gateway at media.<domain> with long cache headers and immutable keys, behind the CDN.
- Private bucket: never exposed directly. Served only by the file gateway at files.<domain>: a small dedicated service (apps/file-gateway, Node/Fastify streaming from the S3 gateway on the internal network; or nginx with `secure_link` + `proxy_pass` if simpler). It accepts only a short-lived signed token (HMAC-SHA256 over assetId, userId, path prefix, expiry; key rotated every 90 days, two keys valid during rotation), checks a revocation list in Redis (`revoked:course:{courseId}`, `revoked:asset:{assetId}`) on every request, and refuses with 403 if revoked even if the token is still valid. Range requests supported for video seeking; responses carry `Cache-Control: private, max-age=300` and are never cached by the CDN.

## B3. Key layout (never use user-supplied names in keys)

- `courses/{courseId}/v{versionNo}/lessons/{lessonId}/{assetId}/{slug}.{ext}`: lesson media and resources
- `courses/{courseId}/v{versionNo}/lessons/{lessonId}/{assetId}/hls/`: transcoded video renditions
- `submissions/{courseId}/{enrollmentId}/{submissionId}/{assetId}.{ext}`: learner uploads
- `certificates/{yyyy}/{certificateCode}.pdf`
- `public/courses/{courseId}/thumb/{assetId}.{webp|avif}`, `public/users/{userId}/avatar/{assetId}.webp`
- `{slug}` = lowercase, ASCII, hyphenated, max 60 chars, derived from the original name.

## B4. Metadata and tags

- System metadata on every object: correct `Content-Type`, `Content-Disposition` (inline for media, attachment with the safe filename for documents), `Cache-Control` (public: `max-age=31536000, immutable`; private: `private, max-age=300`).
- User metadata (`x-amz-meta-*`, supported by all S3-compatible providers; set at upload via the presigned request and preserved on copy): asset-id, course-id, course-version, lesson-id, submission-id, uploader-id, owner-type (course|submission|certificate|profile|content), asset-kind, visibility, pii (true|false), original-filename (RFC 5987 encoded), sha256, schema-version=1.
- Object tags only when `STORAGE_SUPPORTS_TAGGING` is true (env, asset-kind, access-state, course-id, scan-status, retention); they are informational for cost reports and lifecycle. Access decisions NEVER rely on tags.
- The Asset table holds the full metadata for search, reports and the storage dashboard regardless of provider.

## B5. Data model (migration)

- Asset(id UUIDv7, kind, visibility, bucket, key UNIQUE, mime, sizeBytes BigInt, sha256, originalName, width?, height?, durationSec?, pageCount?, uploaderId, courseId?, courseVersionId?, lessonId?, submissionId?, certificateId?, status [PENDING_UPLOAD | SCANNING | PROCESSING | READY | REJECTED | SUSPENDED | DELETED], rejectReason?, scanEngine?, scannedAt?, renditions Json?, retention [STANDARD | LEGAL_HOLD], storageProvider, createdAt, deletedAt?, purgeAfter?). Indexes: (courseId, status), (lessonId), (submissionId), (sha256), (status, purgeAfter).
- Course.status: add DEACTIVATED (hidden from catalogue; learners lose access to all course files and lessons; instructors and admins keep read-only access). Add `deactivatedAt`, `deactivatedById`, `deactivationReason`. ARCHIVED stays: hidden from catalogue, existing enrolled learners keep access.
- Enrollment: add `accessExpiresAt` DateTime? (null = lifetime) and `source` value SUBSCRIPTION.
- SubscriptionPlan(id, name, priceMinor, currency, interval [MONTH | YEAR], courseScope [ALL | CATEGORY | LIST], categoryIds[], courseIds[]); Subscription(id, userId, planId, status [TRIALING | ACTIVE | PAST_DUE | CANCELED | EXPIRED], currentPeriodEnd, graceUntil?, provider, providerRef); renewals by M-Pesa or card with reminders 3 days before currentPeriodEnd.
- SeatAssignment: add `expiresAt` (org seats can end).
- AssetAccessLog(id, assetId, userId, action [URL_ISSUED | DOWNLOAD], ip, userAgent, createdAt): partitioned by month, 180-day retention.

## B6. Upload flow

1. Client calls POST /api/v1/uploads {kind, filename, mime, sizeBytes, context: {courseId?, lessonId?, submissionId?}}. API checks permission (instructor owns the course for course media; enrolled + lesson unlocked for submissions; self for avatar) and the allow-list per kind: video mp4/mov/webm up to 2 GB (multipart); audio mp3/m4a/ogg up to 200 MB; document pdf/docx/pptx/xlsx/csv/txt up to 50 MB; image jpeg/png/webp/heic up to 10 MB; submission image/pdf/doc up to 25 MB. Creates Asset PENDING_UPLOAD.
2. API returns a presigned PUT (files <= 100 MB, signed with exact key, Content-Type, Content-Length and the x-amz-meta-* headers) or presigned multipart part URLs (larger files) for the quarantine key, valid 15 min.
3. Client uploads directly with progress, pause/resume (multipart), cancel and retry; then calls POST /uploads/:id/complete. API HEADs the object, checks size, content type, ETag and metadata, sets Asset SCANNING and enqueues a BullMQ `asset-ingest` job. (The job is idempotent by assetId; storage-side events are not required.) A sweeper job marks PENDING_UPLOAD assets older than 1 h as abandoned and deletes their quarantine objects.
4. Worker: malware scan with ClamAV (self-hosted container, signatures updated hourly); verify real type by magic bytes (reject mismatches); compute sha256 (dedupe within a course); images: strip EXIF/GPS, generate WebP/AVIF sizes 320/640/1280 (sharp); documents: count pages, generate a first-page thumbnail; video: FFmpeg in a worker container -> HLS renditions 240p/360p/720p/1080p + captions placeholder into the private bucket (or, if VIDEO_PROVIDER=cloudflare-stream|mux, hand the file to that service instead); audio: normalise to AAC 64 kbps for low-data.
5. Clean: copy to the final private/public key with metadata (and tags if supported), delete the quarantine object, set Asset READY, emit `asset.ready` (SSE to the uploader). Infected or invalid: delete it, set REJECTED with reason, notify the uploader and admins.

## B7. Access and entitlement (single domain function, unit-tested)

`canAccessAsset(user, asset, now)` returns { allowed, reason } where reason is one of COURSE_DEACTIVATED, NOT_ENROLLED, ACCESS_EXPIRED, SUBSCRIPTION_ENDED, SEAT_ENDED, REFUNDED, LESSON_LOCKED, ACCOUNT_SUSPENDED, ASSET_UNAVAILABLE:

- Asset not READY, or SUSPENDED/DELETED -> deny (admins may still view SUSPENDED).
- Public visibility -> allow.
- Admin -> allow. Course instructor -> allow (read-only if the course is DEACTIVATED).
- Preview lesson of a PUBLISHED course -> allow anyone.
- Learner: course PUBLISHED or ARCHIVED (not DEACTIVATED), enrollment ACTIVE or COMPLETED (not REFUNDED/EXPIRED), `accessExpiresAt` null or in the future, subscription ACTIVE/TRIALING or within `graceUntil` when source = SUBSCRIPTION, org seat not expired when source = ORG, user not suspended, and the lesson is unlocked (Part A gates).
- Submissions: owner learner, course instructors, admins only (the owner always keeps access to their own submissions, even after expiry). Certificate PDFs: holder and admins; the holder always keeps access.
  Cache decisions in Redis `ent:{userId}:{courseId}` for 60 s; invalidate on enrollment, refund, subscription, seat, course-status or gate change.

## B8. Delivery

- Never return raw bucket URLs for private files. GET /api/v1/assets/:id/access -> runs `canAccessAsset`, writes AssetAccessLog, returns a gateway URL with a signed token: documents/images/audio valid 5 min; video token scoped to that asset's `hls/` prefix valid 30 min, refreshed by the player every 20 min only while the check still passes. Denied -> 403 problem+json with the reason code and a human message.
- Rate limit URL issuance to 120/min per user; alert on one asset fetched from more than 5 distinct IPs in 10 min per user (possible link sharing).
- Optional per course: stamp downloaded PDFs with "Licensed to <name> · <email> · <date>" (worker, cached per user).

## B9. Revocation and lifecycle events

- Course deactivated (admin or instructor, with reason and confirmation showing the number of enrolled learners affected): Course DEACTIVATED -> outbox `course.deactivated` -> worker sets the course's Assets to SUSPENDED, writes `revoked:course:{courseId}` to the gateway revocation list in Redis, purges the course's CDN paths, entitlement and course caches, de-indexes search, notifies enrolled learners. Reactivation reverses it. Because tokens live for 5 to 30 minutes and the gateway checks the revocation list on every request, access ends immediately for new requests and within minutes at most. No files are moved or deleted.
- Enrollment expired, refunded, subscription ended (after grace) or seat ended: purge `ent:` cache and stop refreshing video tokens; files stay because other learners may be entitled. Learners keep their certificates and own submissions.
- Lesson or asset removed by the instructor: Asset DELETED, `revoked:asset:{assetId}` added, `purgeAfter` = now + 30 days. A daily purge job deletes objects past `purgeAfter` unless retention = LEGAL_HOLD (the app does this itself; a separate daily job also empties quarantine objects older than 1 day and aborts incomplete multipart uploads older than 1 day, so no storage-side lifecycle features are needed).
- Account deletion (Kenya DPA): delete the user's avatar and submissions within 30 days; certificates are anonymised and revoked unless the user asked to keep them.
- A nightly reconciliation job lists the bucket prefixes in batches and compares them with Asset rows, fixing orphans, missing objects and metadata drift, reporting to admins.

## B10. UI

- Shared upload component: drag-and-drop or browse, type/size hints before upload, progress bar, pause/resume/cancel, "Checking file…" (scanning) and "Processing video…" states, ready preview, clear rejection messages ("This file failed the security check", "This looks like an .exe renamed to .pdf"). Used inside the builder's side sheet (Content and Resources sections).
- Studio: per-course Files library (filter by kind and status, size and usage per lesson, replace file keeps links, delete with confirm), storage used per course.
- Learner: when access is denied, show a friendly state with the reason and next step: "This course has been deactivated by CENTOP" / "Your access ended on 12 Jan 2027 · Renew" / "Your subscription has ended · Renew with M-Pesa" / "Your organisation seat has ended · Contact your organisation admin"; certificates and own submissions stay downloadable from /certificates and /account.
- Admin: Deactivate / Reactivate course with reason, impact count and audit log; Storage dashboard (total by kind, disk used vs capacity per volume server, replication health, last backup, top courses, rejected uploads, access anomalies).

## B11. Configuration

Add to `.env.example`: STORAGE_BACKEND (seaweedfs|garage), STORAGE_ENDPOINT, STORAGE_REGION, STORAGE_FORCE_PATH_STYLE, STORAGE_ACCESS_KEY_ID_API, STORAGE_SECRET_ACCESS_KEY_API, STORAGE_ACCESS_KEY_ID_WORKER, STORAGE_SECRET_ACCESS_KEY_WORKER, STORAGE_BUCKET_QUARANTINE, STORAGE_BUCKET_PRIVATE, STORAGE_BUCKET_PUBLIC, STORAGE_SUPPORTS_TAGGING, STORAGE_SUPPORTS_LIFECYCLE, STORAGE_SUPPORTS_EVENTS, STORAGE_UPLOAD_BASE_URL, PUBLIC_MEDIA_BASE_URL, FILE_GATEWAY_URL, FILE_TOKEN_KEYS (current,previous), VIDEO_PROVIDER (ffmpeg|cloudflare-stream|mux), CLAMAV_HOST, UPLOAD_MAX_VIDEO_MB, UPLOAD_MAX_DOC_MB. Remove any AWS or Cloudflare R2 variables (KMS_KEY_ID, CLOUDFRONT__, MEDIACONVERT__, R2_*). Backup target: BACKUP_S3_ENDPOINT, BACKUP_S3_BUCKET, BACKUP_ACCESS_KEY_ID, BACKUP_SECRET_ACCESS_KEY, BACKUP_ENCRYPTION_KEY.

## B12. Tests

- Unit: canAccessAsset for every reason code and role; key/slug builder; metadata builder; MIME allow-list; gateway token sign/verify (expiry, wrong prefix, rotated key, revoked course).
- Integration (Testcontainers + SeaweedFS + ClamAV): presigned PUT rejects wrong type/size/key; complete -> scan -> READY with correct metadata; EICAR test file -> REJECTED and deleted; deactivation makes the gateway return 403 for a still-valid token; token denied after expiry or refund; the same suite runs against Garage; a restore test restores a backed-up object into an empty bucket.
- E2E (Playwright): instructor uploads a PDF and a video -> learner views both -> admin deactivates the course -> learner sees "deactivated" and the old link fails immediately -> reactivate restores access; subscription learner loses access after grace, keeps certificate download.

## B13. Acceptance criteria

The app runs on SeaweedFS or Garage by changing env vars only, with no paid storage service required; losing one volume server loses no files; nightly backups restore successfully; no private-file bucket URLs exist anywhere in the app; every object has the required metadata; uploads are scanned before anyone can open them; deactivating a course or ending a learner's access blocks file access within minutes without deleting data; learners always keep their own certificates and submissions; all storage tests pass in CI.

# PART C: INSTRUCTOR ENROLMENT, COMMISSION, PAYOUTS AND EARNINGS DASHBOARDS

## C1. Rules (domain, 100% unit-tested; money in integer minor units, percentages in basis points)

- Only an ADMIN can enrol an instructor and set or change their commission and payout frequency. Instructors see their terms read-only.
- Commission = the platform's cut, a percentage (0-100%, two decimals) of the instructor's net sales for each settlement period. Payout frequency per instructor: DAILY, WEEKLY or MONTHLY. Platform defaults (commission %, frequency, hold days, minimum payout) live in PlatformSettings; each instructor can have their own.
- Net sales for a period = the instructor's share of paid orders (by CourseInstructor.revenueSharePct when a course has several instructors) minus refunds, minus payment-processing fees when PlatformSettings.feesBorneBy = INSTRUCTOR (default PLATFORM). Commission = round(netSales x commissionPct). Instructor net = netSales - commission - adjustments.
- Hold period: earnings become AVAILABLE only after the refund window (PlatformSettings.holdDays, default 7) has passed for the order. Statements include only AVAILABLE earnings.
- Periods are in Africa/Nairobi time: DAILY = 00:00-23:59 previous day; WEEKLY = Monday-Sunday; MONTHLY = calendar month. The settlement job runs at 02:00 EAT after each period closes.
- Rate changes are never retroactive: an admin sets a new commission % or frequency with an effective date that must be the start of a future period (default: next period). Every earning stores the agreement id and rate in force when it was settled.
- Refund after payout: a negative adjustment carried into the next statement; if the balance stays negative it is carried forward, never deducted from a payment provider directly.
- Minimum payout (default KSh 500): below it, the balance rolls over to the next period.
- Taxes: configurable withholding % and VAT handling fields in PlatformSettings (default 0), shown as separate lines on statements; get the actual values from an accountant.

## C2. Data model (migration)

- InstructorInvite(id, email?, phone?, invitedById, proposedCommissionBps, proposedFrequency, message?, tokenHash, expiresAt, acceptedAt?, revokedAt?).
- InstructorProfile: add `status` [INVITED | PENDING_VERIFICATION | ACTIVE | SUSPENDED | OFFBOARDED], `payoutMethod` [MPESA | BANK], `payoutPhone` (encrypted), `bankDetails` (encrypted Json), `kraPin` (encrypted, optional), `minPayoutMinor?`, `verifiedAt`.
- InstructorAgreement(id, instructorId, commissionBps, payoutFrequency [DAILY | WEEKLY | MONTHLY], effectiveFrom, effectiveTo?, createdById, note). Exactly one open-ended agreement per instructor; overlapping ranges rejected.
- EarningEntry(id, instructorId, orderId?, refundId?, courseId, type [SALE | REFUND | ADJUSTMENT], grossMinor, feeMinor, netSalesMinor, currency, status [HELD | AVAILABLE | SETTLED], availableAt, statementId?, createdAt). UNIQUE(instructorId, orderId, type) for idempotency.
- Statement(id, instructorId, agreementId, periodStart, periodEnd, frequency, commissionBps, netSalesMinor, commissionMinor, withholdingMinor, adjustmentsMinor, payableMinor, carriedForwardMinor, status [DRAFT | APPROVED | PAID | FAILED | CARRIED_FORWARD], pdfKey, createdAt). UNIQUE(instructorId, periodStart, periodEnd).
- Payout (extend the main prompt's table): statementId, method, destinationMasked, providerRef, status [QUEUED | SENT | CONFIRMED | FAILED], failureReason?, attemptCount, approvedById, approvedAt.
- PlatformSettings: defaultCommissionBps, defaultFrequency, holdDays, minPayoutMinor, feesBorneBy, withholdingBps, payoutApprovalRequired (default true).

## C3. API

Admin (role ADMIN; TOTP required for finance actions; every action audit-logged):

- POST /admin/instructors/invite {email|phone, name, commissionBps, frequency, message?}; or POST /admin/instructors {userId, ...} to promote an existing user. GET /admin/instructors (filters: status, frequency; search). PATCH /admin/instructors/:id/status (suspend, reactivate, offboard).
- POST /admin/instructors/:id/agreements {commissionBps, frequency, effectiveFrom, note} (validates future period start); GET history.
- GET /admin/finance/summary?from&to&groupBy=day|week|month; GET /admin/finance/instructors?period=...; GET /admin/finance/statements?status=DRAFT; POST /admin/finance/statements/:id/approve | approve-bulk; POST /admin/payouts/:id/retry; GET exports as CSV.
- PUT /admin/settings/finance (PlatformSettings).
  Instructor (own data only):
- POST /instructor-invites/:token/accept (signs instructor terms, verifies phone, adds payout details); GET /me/instructor/agreement (current + upcoming change).
- GET /me/earnings/summary?groupBy=day|week|month&from&to; GET /me/earnings/courses; GET /me/statements (+ PDF and CSV download); GET /me/payouts; PATCH /me/payout-method (TOTP + SMS confirmation; changes apply from the next statement).

## C4. Worker, events and notifications

- On payment.succeeded -> create EarningEntry SALE (HELD, availableAt = paidAt + holdDays). On refund.processed -> REFUND entry (or adjustment if already settled). Hourly job moves HELD -> AVAILABLE.
- Settlement cron (02:00 EAT): for each instructor whose period just closed, build the Statement in one transaction from AVAILABLE entries using the agreement in force for that period, render the PDF, mark DRAFT (or APPROVED if payoutApprovalRequired is false).
- Payout job on APPROVED: M-Pesa B2C (Daraja) or bank transfer via the payment provider, idempotent by statement id; result callback -> CONFIRMED/FAILED; FAILED retries with backoff, then alerts admins.
- Notifications: instructor gets "Statement ready", "Payout sent (M-Pesa ref …)", "Payout failed", and "Your commission changes from X% to Y% on <date>" at least 7 days before an agreement change (email + in-app + SMS).
- Outbox events: instructor.invited, instructor.activated, agreement.changed, earning.created, statement.created, statement.approved, payout.confirmed, payout.failed.

## C5. Redis

- `fin:inst:{instructorId}:{groupBy}:{from}:{to}` dashboard aggregates, TTL 5 min, invalidated on earning or statement events; `fin:admin:summary:*` TTL 5 min.
- Nightly rollup tables (daily per instructor and per course) feed the charts; dashboards never scan raw orders.
- Locks: `lock:settlement:{instructorId}:{period}` and `lock:payout:{statementId}` to stop double settlement or double payment.

## C6. Web UI

Admin (/admin/instructors and /admin/finance):

- "Enrol instructor" button opens a side sheet: find an existing user or invite by email/phone, name, commission % (prefilled from default), payout frequency (Daily / Weekly / Monthly radio), optional message, preview of the invite. Instructor list: avatar, name, status chip, commission %, frequency, courses, current-period net sales, next payout date, actions (Edit terms, Suspend, View earnings). "Edit terms" shows the history and requires an effective date (next period by default) with a summary: "From 1 Jan 2027, commission 25% (was 30%), paid monthly (was weekly)".
- Finance dashboard: KPI tiles (gross sales, refunds, platform commission revenue, instructor earnings, payouts due this cycle, failed payouts), chart of sales vs commission over time (day/week/month toggle), table by instructor (period, net sales, commission %, commission, payable, status), statements awaiting approval with Approve / Approve all, payouts list with retry, CSV export, finance settings card.
  Instructor (/teach/earnings):
- KPI tiles: this period's net sales, platform commission (shows the rate, e.g. "30%"), your earnings, on hold (with "available on" date), next payout date and estimated amount, total paid to date.
- Chart of earnings over time (day/week/month toggle), table per course (sales, refunds, net sales, commission, earnings), statements list with PDF/CSV download, payouts list with status and M-Pesa reference, "Your terms" card (commission %, frequency, payout method masked, upcoming change notice).
- Empty states for new instructors ("Your first sale will show here") and clear explanations of hold periods.
  Accept-invite flow (/instructor/accept/$token): welcome, terms (shows commission and frequency), phone verification, payout details, done -> studio.
  All finance charts follow the design tokens, include a table alternative for screen readers, and use Intl.NumberFormat for KSh.

## C7. Seed

PlatformSettings default commission 30%, weekly, hold 7 days, minimum KSh 500. The six prototype instructors ACTIVE with mixed terms (e.g. Amina Wekesa 25% monthly, Nia Okafor 30% weekly, Tendai Moyo 20% daily), 60 days of sample orders and refunds, settled statements and payouts, one failed payout, one pending invite and one scheduled commission change.

## C8. Tests

- Unit: commission and net calculation (multi-instructor share, fees borne by either side, withholding, rounding), period boundaries in Africa/Nairobi across month ends and leap years, hold-period availability, refund after payout -> negative carry-forward, minimum payout roll-over, agreement selection when a change takes effect mid-way through the data range.
- Integration: settlement idempotency (running the job twice creates one statement), payout idempotency, M-Pesa B2C callback success/failure, permissions (instructor cannot read another instructor's earnings or change their own rate; admin finance actions require TOTP).
- E2E: admin invites an instructor at 20% weekly -> instructor accepts and adds M-Pesa -> learner buys a course -> after the hold period the weekly statement shows net sales, 20% commission and payable -> admin approves -> payout confirmed -> both dashboards show matching figures; admin changes the rate to 25% from next week and the current week's statement still uses 20%.

## C9. Acceptance criteria

Only admins can enrol instructors and set commission and payout frequency; changes apply only from a future period and are kept as history; every statement reconciles to the cent with its orders, refunds, fees and commission; no earnings are paid before the hold period; settlement and payouts cannot run twice; instructor and admin dashboards show the same numbers for the same period; all finance tests pass in CI.
```

## Course builder reference code (goes with Add-on Part A, section A10)

Paste these two files together with the add-on prompt, or save them in the repo as `docs/reference/course-builder.css` and `docs/reference/course-builder.js` and tell your coding tool where they are. To view the prototype on its own, load both files in any page that defines the design-token CSS variables and call `mountCourseBuilder(document.getElementById('course-builder'))`.

```css
/* course-builder.css: CENTOP course builder reference styles (uses the design-token CSS variables) */
#cx2-studio {
  --b: var(--border);
  font-family: "DM Sans", sans-serif;
  color: var(--foreground);
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
#cx2-studio * {
  box-sizing: border-box;
}
#cx2-studio h2 {
  font-family: "Plus Jakarta Sans", sans-serif;
  font-size: 32px;
  letter-spacing: -0.03em;
  margin: 0;
  font-weight: 730;
}
#cx2-studio h2 em {
  font-family: Georgia, serif;
  font-style: italic;
  color: var(--primary);
  font-weight: 500;
}
.c2-eyebrow {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: color-mix(in oklch, var(--foreground) 55%, transparent);
  font-weight: 600;
}
.c2-card {
  background: var(--card);
  border: 1px solid var(--b);
  border-radius: 16px;
  padding: 18px;
}
.c2-tabs {
  display: flex;
  gap: 4px;
  background: var(--muted);
  padding: 4px;
  border-radius: 999px;
  width: max-content;
  max-width: 100%;
  overflow: auto;
}
.c2-tab {
  border: 0;
  background: transparent;
  padding: 8px 16px;
  border-radius: 999px;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  color: inherit;
  white-space: nowrap;
}
.c2-tab[aria-selected="true"] {
  background: var(--card);
  box-shadow: 0 1px 3px #0001;
  font-weight: 600;
}
.c2-badge {
  display: inline-block;
  background: var(--primary);
  color: var(--primary-foreground);
  border-radius: 999px;
  font-size: 11px;
  padding: 1px 7px;
  margin-left: 4px;
}
.c2-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}
.c2-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
.c2-field > label,
.c2-lbl {
  font-size: 12px;
  font-weight: 600;
}
.c2-input,
.c2-select,
.c2-text {
  font: inherit;
  font-size: 14px;
  border: 1px solid var(--b);
  border-radius: 10px;
  padding: 9px 11px;
  background: var(--background);
  color: inherit;
  width: 100%;
}
.c2-text {
  min-height: 80px;
  resize: vertical;
}
.c2-input:focus,
.c2-select:focus,
.c2-text:focus,
.c2-btn:focus-visible,
.c2-icon:focus-visible,
.c2-row:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 2px;
}
.c2-help {
  font-size: 12px;
  color: color-mix(in oklch, var(--foreground) 60%, transparent);
}
.c2-radio {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  border: 1px solid var(--b);
  border-radius: 12px;
  padding: 10px 12px;
  cursor: pointer;
  background: var(--background);
}
.c2-radio:has(input:checked) {
  border-color: var(--primary);
  background: color-mix(in oklch, var(--secondary) 60%, var(--card));
}
.c2-radio input {
  margin-top: 3px;
  accent-color: var(--primary);
}
.c2-radio b {
  font-size: 14px;
  display: block;
}
.c2-btn {
  font: inherit;
  font-size: 14px;
  border-radius: 999px;
  padding: 8px 16px;
  border: 1px solid var(--b);
  background: var(--card);
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.c2-btn.pri {
  background: var(--primary);
  color: var(--primary-foreground);
  border-color: var(--primary);
}
.c2-btn.ghost {
  border-color: transparent;
  background: transparent;
  color: var(--primary);
  font-weight: 600;
  padding: 6px 8px;
}
.c2-btn.danger {
  background: oklch(55% 0.17 30);
  border-color: oklch(55% 0.17 30);
  color: #fff;
}
.c2-icon {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  color: inherit;
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  flex: none;
}
.c2-icon:hover {
  background: var(--muted);
  border-color: var(--b);
}
.c2-icon svg {
  width: 17px;
  height: 17px;
}
.c2-grip {
  cursor: grab;
  color: color-mix(in oklch, var(--foreground) 40%, transparent);
}
.c2-mod {
  border: 1px solid var(--b);
  border-radius: 16px;
  background: var(--card);
  overflow: visible;
}
.c2-modhead {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 14px 14px 10px;
}
.c2-modhead .c2-titlebox {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.c2-modtitle {
  font-family: "Plus Jakarta Sans", sans-serif;
  font-weight: 700;
  font-size: 17px;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 3px 6px;
  margin-left: -6px;
  background: transparent;
  color: inherit;
  width: 100%;
}
.c2-modtitle:hover {
  border-color: var(--b);
}
.c2-lessons {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 14px 12px;
}
.c2-row {
  display: flex;
  gap: 8px;
  align-items: center;
  border: 1px solid var(--b);
  border-radius: 12px;
  padding: 8px 8px 8px 6px;
  background: var(--background);
  cursor: pointer;
  position: relative;
}
.c2-row:hover {
  border-color: color-mix(in oklch, var(--primary) 45%, var(--b));
}
.c2-row.drop {
  box-shadow: 0 -3px 0 var(--primary);
}
.c2-row.dragging {
  opacity: 0.4;
}
.c2-tico {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--secondary);
  color: var(--primary);
  display: grid;
  place-items: center;
  flex: none;
}
.c2-tico svg {
  width: 16px;
  height: 16px;
}
.c2-rowmain {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.c2-rowtitle {
  font-weight: 600;
  font-size: 15px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.c2-rowtitle.empty {
  color: color-mix(in oklch, var(--foreground) 45%, transparent);
  font-style: italic;
  font-weight: 500;
}
.c2-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 3px;
}
.c2-chip {
  font-size: 11.5px;
  border-radius: 999px;
  padding: 2px 8px;
  background: var(--accent);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.c2-chip svg {
  width: 11px;
  height: 11px;
}
.c2-chip.warn {
  background: oklch(93% 0.05 30);
  color: oklch(45% 0.15 30);
}
.c2-chip.ok {
  background: var(--secondary);
  color: var(--primary);
}
.c2-attn {
  font-size: 11.5px;
  color: oklch(48% 0.16 30);
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-weight: 600;
  white-space: nowrap;
}
.c2-attn::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: oklch(58% 0.18 30);
}
.c2-add {
  font-size: 12px;
  color: var(--primary);
  font-weight: 600;
  white-space: nowrap;
}
.c2-menuwrap {
  position: relative;
}
.c2-menu {
  position: absolute;
  right: 0;
  top: 36px;
  z-index: 30;
  background: var(--card);
  border: 1px solid var(--b);
  border-radius: 12px;
  box-shadow: 0 10px 30px #0002;
  padding: 6px;
  min-width: 190px;
  display: flex;
  flex-direction: column;
}
.c2-menu button {
  all: unset;
  padding: 8px 10px;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  gap: 8px;
  align-items: center;
}
.c2-menu button:hover,
.c2-menu button:focus-visible {
  background: var(--muted);
}
.c2-menu button[disabled] {
  opacity: 0.4;
  cursor: default;
}
.c2-menu hr {
  border: 0;
  border-top: 1px solid var(--b);
  margin: 4px 0;
}
.c2-menu .red {
  color: oklch(50% 0.17 30);
}
.c2-confirm {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
  background: oklch(96% 0.03 30);
  border: 1px solid oklch(85% 0.07 30);
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 14px;
}
.c2-quick {
  display: flex;
  gap: 8px;
  align-items: flex-end;
  flex-wrap: wrap;
  border: 1px dashed var(--b);
  border-radius: 12px;
  padding: 10px;
}
.c2-quick .c2-field {
  flex: 1 1 180px;
}
.c2-quiz {
  margin: -2px 0 4px 40px;
  border-left: 2px solid var(--secondary);
  padding: 10px 0 4px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.c2-q {
  border: 1px solid var(--b);
  border-radius: 12px;
  padding: 10px;
  background: var(--card);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.c2-opt {
  display: flex;
  gap: 8px;
  align-items: center;
}
.c2-opt input[type="radio"] {
  accent-color: var(--primary);
  width: 16px;
  height: 16px;
}
.c2-foot {
  position: sticky;
  bottom: 12px;
  z-index: 5;
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  background: color-mix(in oklch, var(--card) 92%, transparent);
  backdrop-filter: blur(6px);
  border: 1px solid var(--b);
  border-radius: 16px;
  padding: 10px 12px;
  box-shadow: 0 6px 20px #0001;
}
.c2-sum {
  flex: 1;
  min-width: 180px;
  font-size: 13px;
}
.c2-alert {
  border: 1px solid oklch(80% 0.09 30);
  background: oklch(97% 0.02 30);
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 14px;
}
.c2-alert ul {
  margin: 6px 0 0;
  padding-left: 18px;
}
.c2-alert a {
  color: oklch(45% 0.15 30);
  cursor: pointer;
  text-decoration: underline;
}
.c2-success {
  border: 1px solid color-mix(in oklch, var(--primary) 40%, var(--b));
  background: var(--secondary);
  border-radius: 14px;
  padding: 12px 14px;
  font-size: 14px;
}
.c2-scrim {
  position: fixed;
  inset: 0;
  background: #0003;
  z-index: 2147483645;
}
.c2-sheet {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(480px, 100vw);
  background: var(--card);
  z-index: 2147483646;
  box-shadow: -10px 0 40px #0002;
  display: flex;
  flex-direction: column;
  font-family: "DM Sans", sans-serif;
  color: var(--foreground);
  animation: c2in 0.18s ease-out;
}
@keyframes c2in {
  from {
    transform: translateX(30px);
    opacity: 0.4;
  }
}
@media (prefers-reduced-motion: reduce) {
  .c2-sheet {
    animation: none;
  }
}
.c2-sheet * {
  box-sizing: border-box;
}
.c2-shead {
  padding: 16px 18px;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.c2-shead h3 {
  margin: 2px 0 0;
  font-family: "Plus Jakarta Sans", sans-serif;
  font-size: 20px;
  letter-spacing: -0.02em;
}
.c2-sbody {
  flex: 1;
  overflow: auto;
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.c2-sec {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.c2-sec + .c2-sec {
  border-top: 1px solid var(--border);
  padding-top: 16px;
}
.c2-sfoot {
  border-top: 1px solid var(--border);
  padding: 12px 18px;
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.c2-check {
  display: flex;
  gap: 9px;
  align-items: flex-start;
  font-size: 14px;
}
.c2-check input {
  accent-color: var(--primary);
  width: 16px;
  height: 16px;
  margin-top: 2px;
}
.c2-sub {
  margin-left: 25px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.c2-appr {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 12px;
  background: var(--background);
}
.c2-av {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 13px;
  flex: none;
  background: var(--accent);
}
.c2-pv {
  display: grid;
  grid-template-columns: minmax(0, 240px) 1fr;
  gap: 14px;
}
@media (max-width: 640px) {
  .c2-pv {
    grid-template-columns: 1fr;
  }
  .c2-quiz {
    margin-left: 8px;
  }
  #cx2-studio h2 {
    font-size: 26px;
  }
}
.c2-pvitem {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 13.5px;
  padding: 6px 4px;
}
.c2-pvitem svg {
  width: 14px;
  height: 14px;
  flex: none;
}
.c2-note {
  font-size: 12.5px;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--accent);
}
.c2-menu svg {
  width: 15px;
  height: 15px;
  flex: none;
}
.c2-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
```

```js
/**
 * CENTOP Academy · Course builder · REFERENCE IMPLEMENTATION (vanilla JS, in-memory)
 * Approved look and behaviour for /teach/courses/$id (Build | Approvals | Preview as learner).
 * Port to React components in apps/web/src/features/studio; keep markup, labels, copy, CSS classes
 * (or equivalent Tailwind/shadcn tokens) and interactions identical. Replace in-memory state with
 * TanStack Query + the studio API (A3); keep validation in sync with validateCurriculum (A2).
 * Usage: const b = mountCourseBuilder(document.getElementById('course-builder'), optionalInitialState);
 * Requires the design-token CSS variables (--background, --foreground, --primary, --primary-foreground,
 * --secondary, --accent, --muted, --border, --card, --ring) and course-builder.css.
 */
function mountCourseBuilder(host, initialState) {
  /* ---------- icons ---------- */
  const I = {
    grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>',
    more: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 15 6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>',
    trash:
      '<svg viewBox="0 0 24 24" width="15" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m5 12 5 5 9-10"/></svg>',
    circle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/></svg>',
    READING:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z"/></svg>',
    VIDEO: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
    QUIZ: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>',
    ASSIGNMENT:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg>',
    LIVE: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="2"/><path d="M16.2 7.8a6 6 0 0 1 0 8.4M7.8 16.2a6 6 0 0 1 0-8.4M19 5a10 10 0 0 1 0 14M5 19A10 10 0 0 1 5 5"/></svg>',
  };
  const TYPES = {
    READING: "Reading",
    VIDEO: "Video",
    QUIZ: "Quiz",
    ASSIGNMENT: "Assignment",
    LIVE: "Live",
  };
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  let seq = 100;
  const uid = (p) => p + ++seq;
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const newQuiz = () => ({
    pass: 70,
    attempts: "",
    timer: "",
    reveal: "AFTER_PASS",
    questions: [
      {
        id: uid("q"),
        text: "",
        options: [
          { id: uid("o"), text: "" },
          { id: uid("o"), text: "" },
        ],
        correct: null,
      },
    ],
  });

  /* ---------- state ---------- */
  const S = initialState
    ? clone(initialState)
    : {
        course: {
          title: "Soil Health Starter",
          category: "Agriculture",
          format: "Self-paced",
          price: "1500",
          cert: "APPROVAL",
          minScore: "",
        },
        modules: [
          {
            id: "m1",
            title: "Start with the soil",
            summary: "What healthy soil looks like and why it matters.",
            drip: "",
            rule: null,
            lessons: [
              {
                id: "l1",
                title: "What healthy soil looks like",
                type: "READING",
                dur: 8,
                required: true,
                preview: true,
                content: "",
                rule: null,
              },
              {
                id: "l2",
                title: "Reading your soil",
                type: "VIDEO",
                dur: 12,
                required: true,
                preview: false,
                content: "",
                rule: null,
              },
              {
                id: "l3",
                title: "Soil basics quiz",
                type: "QUIZ",
                dur: 5,
                required: true,
                preview: false,
                content: "",
                rule: null,
                quiz: {
                  pass: 70,
                  attempts: "3",
                  timer: "",
                  reveal: "AFTER_PASS",
                  questions: [
                    {
                      id: "q1",
                      text: "Which practice best protects soil moisture?",
                      options: [
                        { id: "o1", text: "Leaving soil bare" },
                        { id: "o2", text: "Mulching" },
                        { id: "o3", text: "Burning crop residue" },
                      ],
                      correct: "o2",
                    },
                    {
                      id: "q2",
                      text: "A sign of healthy soil is…",
                      options: [
                        { id: "o4", text: "Visible soil life such as earthworms" },
                        { id: "o5", text: "A hard, cracked surface" },
                      ],
                      correct: "o4",
                    },
                  ],
                },
              },
            ],
          },
          {
            id: "m2",
            title: "Field practice",
            summary: "",
            drip: "",
            rule: { prev: false, quiz: "l3", min: 70, approval: false, note: "" },
            lessons: [
              {
                id: "l4",
                title: "Mulching and cover crops",
                type: "READING",
                dur: 10,
                required: true,
                preview: false,
                content: "",
                rule: null,
              },
              {
                id: "l5",
                title: "Upload your soil test photo",
                type: "ASSIGNMENT",
                dur: 10,
                required: true,
                preview: false,
                content: "",
                rule: {
                  prev: false,
                  quiz: null,
                  min: "",
                  approval: true,
                  note: "Bring your soil test photo to the session.",
                },
              },
            ],
          },
          {
            id: "m3",
            title: "Plan your season",
            summary: "",
            drip: "",
            rule: { prev: true, quiz: null, min: "", approval: false, note: "" },
            lessons: [
              {
                id: "l6",
                title: "",
                type: "READING",
                dur: 9,
                required: true,
                preview: false,
                content: "",
                rule: null,
              },
            ],
          },
        ],
        approvals: [
          {
            id: "a1",
            kind: "unlock",
            name: "Joy Mwangi",
            ini: "JM",
            col: "oklch(90% .06 150)",
            when: "12 min ago",
            what: "Wants to unlock the lesson 'Upload your soil test photo'",
            status: "PENDING",
            note: "",
          },
          {
            id: "a2",
            kind: "unlock",
            name: "Peter Otieno",
            ini: "PO",
            col: "oklch(90% .06 60)",
            when: "1 h ago",
            what: "Wants to unlock the lesson 'Upload your soil test photo'",
            status: "PENDING",
            note: "",
          },
          {
            id: "a3",
            kind: "cert",
            name: "Grace Achieng",
            ini: "GA",
            col: "oklch(90% .06 250)",
            when: "Yesterday",
            what: "Completed Soil Health Starter · quiz best 90% · 1 photo submitted",
            status: "PENDING",
            note: "",
          },
        ],
        drafts: [],
      };
  const U = {
    tab: "build",
    menu: null,
    sheet: null,
    draft: null,
    qopen: { l3: true },
    confirm: null,
    quick: {},
    problems: null,
    saved: null,
    dragId: null,
    focusAfter: null,
    settingsOpen: true,
  };

  /* ---------- helpers ---------- */
  const order = () => {
    const out = [];
    S.modules.forEach((m, mi) => {
      out.push({ kind: "module", item: m, mi });
      m.lessons.forEach((l, li) => out.push({ kind: "lesson", item: l, mi, li, mod: m }));
    });
    return out;
  };
  const findLesson = (id) => {
    for (const m of S.modules) {
      const i = m.lessons.findIndex((l) => l.id === id);
      if (i >= 0) return { m, l: m.lessons[i], i };
    }
    return null;
  };
  const findModule = (id) => S.modules.find((m) => m.id === id);
  const lessonNo = (id) => {
    const f = findLesson(id);
    return f ? `${S.modules.indexOf(f.m) + 1}.${f.i + 1}` : "";
  };
  const idx = (id) => order().findIndex((o) => o.item.id === id);
  const earlierQuizzes = (id) => {
    const pos = idx(id);
    return order().filter(
      (o, i) =>
        o.kind === "lesson" && o.item.type === "QUIZ" && (pos < 0 || i < pos) && o.item.id !== id,
    );
  };
  function ruleParts(r) {
    const p = [];
    if (!r) return p;
    if (r.prev) p.push("prev");
    if (r.quiz !== undefined && r.quiz !== null) p.push("quiz");
    if (r.approval) p.push("approval");
    return p;
  }
  function ruleProblems(item) {
    const r = item.rule,
      out = [];
    if (!r) return out;
    const pos = idx(item.id);
    if (r.prev && pos === 0)
      out.push('"Previous step complete" can\'t be used on the very first item');
    if (ruleParts(r).includes("quiz")) {
      if (!r.quiz) out.push("Choose the quiz learners must pass");
      else {
        const f = findLesson(r.quiz);
        if (!f || f.l.type !== "QUIZ")
          out.push("The chosen quiz was removed or is no longer a quiz");
        else if (idx(r.quiz) > pos)
          out.push(`"${f.l.title || "Untitled quiz"}" now comes after this item`);
      }
      const mn = Number(r.min);
      if (r.min !== "" && !(mn >= 1 && mn <= 100))
        out.push("Minimum score must be between 1 and 100");
    }
    return out;
  }
  function chips(item) {
    const r = item.rule;
    let h = "";
    if (!r) return h;
    if (r.prev) h += `<span class="c2-chip">${I.lock} Previous step complete</span>`;
    if (ruleParts(r).includes("quiz")) {
      const f = r.quiz && findLesson(r.quiz);
      const t = f ? f.l.title || "Untitled quiz" : "no quiz chosen";
      h += `<span class="c2-chip">${I.lock} Pass '${esc(t)}' · ${esc(r.min || (f && f.l.quiz?.pass) || 70)}%</span>`;
    }
    if (r.approval) h += `<span class="c2-chip">${I.lock} Instructor approval</span>`;
    ruleProblems(item).forEach((p) => (h += `<span class="c2-chip warn">⚠ ${esc(p)}</span>`));
    return h;
  }
  function lessonProblems(l) {
    const out = [];
    if (!l.title.trim()) out.push("Lesson title is missing");
    if (!(Number(l.dur) > 0)) out.push("Duration must be at least 1 minute");
    if (l.type === "QUIZ") {
      const q = l.quiz;
      if (!q || !q.questions.length) out.push("Quiz has no questions");
      else
        q.questions.forEach((x, i) => {
          if (!x.text.trim()) out.push(`Question ${i + 1} has no text`);
          if (x.options.some((o) => !o.text.trim()))
            out.push(`Question ${i + 1} has a blank option`);
          if (x.options.length < 2) out.push(`Question ${i + 1} needs at least 2 options`);
          if (!x.options.some((o) => o.id === x.correct))
            out.push(`Question ${i + 1} has no correct answer`);
        });
    }
    return out.concat(ruleProblems(l));
  }
  function allProblems() {
    const out = [];
    if (!S.course.title.trim()) out.push({ id: "course", msg: "Course title is missing" });
    if (Number(S.course.price) < 0 || S.course.price === "")
      out.push({ id: "course", msg: "Price must be 0 (free) or more" });
    const ms = S.course.minScore;
    if (ms !== "" && !(Number(ms) >= 1 && Number(ms) <= 100))
      out.push({ id: "course", msg: "Certificate minimum score must be between 1 and 100" });
    if (
      ms !== "" &&
      S.course.cert !== "NONE" &&
      !order().some((o) => o.kind === "lesson" && o.item.type === "QUIZ")
    )
      out.push({ id: "course", msg: "A minimum quiz score is set but the course has no quiz" });
    if (!S.modules.length) out.push({ id: "course", msg: "Add at least one module" });
    S.modules.forEach((m, mi) => {
      const nm = `Module ${mi + 1}`;
      if (!m.title.trim()) out.push({ id: m.id, msg: `${nm}: title is missing` });
      if (!m.lessons.length) out.push({ id: m.id, msg: `${nm}: has no lessons` });
      ruleProblems(m).forEach((p) => out.push({ id: m.id, msg: `${nm}: ${p}` }));
      m.lessons.forEach((l, li) =>
        lessonProblems(l).forEach((p) =>
          out.push({ id: l.id, msg: `Lesson ${mi + 1}.${li + 1}: ${p}` }),
        ),
      );
    });
    return out;
  }
  const totalMin = () =>
    S.modules.reduce((a, m) => a + m.lessons.reduce((b, l) => b + (Number(l.dur) || 0), 0), 0);
  const modMin = (m) => m.lessons.reduce((b, l) => b + (Number(l.dur) || 0), 0);
  const certLabel = {
    AUTO: "Certificate: automatic",
    APPROVAL: "Certificate: your approval",
    NONE: "No certificate",
  };

  /* ---------- render ---------- */
  const root = document.createElement("div");
  root.id = "cx2-studio";
  host.replaceChildren(root);
  const sheetHost = document.createElement("div");
  sheetHost.id = "cx2-sheet-host";
  document.body.appendChild(sheetHost);

  function render() {
    const pend = S.approvals.filter((a) => a.status === "PENDING").length;
    root.innerHTML = `
  <div style="display:flex;flex-direction:column;gap:6px">
    <span class="c2-eyebrow">Instructor studio · course builder</span>
    <h2>Build a new <em>course.</em></h2>
  </div>
  <div class="c2-tabs" role="tablist" aria-label="Course builder">
    ${[
      ["build", "Build"],
      ["approvals", `Approvals${pend ? `<span class="c2-badge">${pend}</span>` : ""}`],
      ["preview", "Preview as learner"],
    ]
      .map(
        ([k, t]) =>
          `<button class="c2-tab" role="tab" aria-selected="${U.tab === k}" data-act="tab" data-k="${k}">${t}</button>`,
      )
      .join("")}
  </div>
  ${U.tab === "build" ? buildTab() : U.tab === "approvals" ? approvalsTab() : previewTab()}`;
    if (U.focusAfter) {
      const el = root.querySelector(U.focusAfter) || document.querySelector(U.focusAfter);
      U.focusAfter = null;
      el && el.focus();
    }
  }

  function buildTab() {
    const c = S.course,
      pr = allProblems();
    return `
  ${U.saved ? `<div class="c2-success" role="status">✓ Draft saved: <b>${esc(U.saved.title)}</b> · ${esc(U.saved.sum)}</div>` : ""}
  ${U.problems && U.problems.length ? `<div class="c2-alert" role="alert"><b>Fix ${plural(U.problems.length, "problem")} before saving</b><ul>${U.problems.map((p) => `<li><a data-act="goto" data-id="${p.id}">${esc(p.msg)}</a></li>`).join("")}</ul></div>` : ""}
  <section class="c2-card" aria-labelledby="c2-set-h" data-anchor="course">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:${U.settingsOpen ? "14px" : "0"}">
      <div style="flex:1"><div class="c2-eyebrow" id="c2-set-h">Course settings</div>
      ${U.settingsOpen ? "" : `<div style="font-weight:600;margin-top:3px">${esc(c.title || "Untitled course")} · ${esc(c.category)} · ${esc(c.format)} · ${Number(c.price) ? "KSh " + Number(c.price).toLocaleString() : "Free"} · ${certLabel[c.cert]}</div>`}</div>
      <button class="c2-btn ghost" data-act="toggleSettings" aria-expanded="${U.settingsOpen}">${U.settingsOpen ? "Collapse" : "Edit settings"}</button>
    </div>
    ${
      U.settingsOpen
        ? `
    <div class="c2-grid">
      <div class="c2-field" style="grid-column:1/-1"><label for="c2-ct">Course title</label><input id="c2-ct" class="c2-input" data-bind="course.title" value="${esc(c.title)}" placeholder="e.g. Soil Health Starter"></div>
      <div class="c2-field"><label for="c2-cc">Category</label><select id="c2-cc" class="c2-select" data-bind="course.category">${["Agriculture", "Sustainability", "Business skills"].map((o) => `<option ${o === c.category ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="c2-field"><label for="c2-cf">Format</label><select id="c2-cf" class="c2-select" data-bind="course.format">${["Self-paced", "Live", "Hybrid"].map((o) => `<option ${o === c.format ? "selected" : ""}>${o}</option>`).join("")}</select></div>
      <div class="c2-field"><label for="c2-cp">Price (KSh)</label><input id="c2-cp" class="c2-input" type="number" min="0" data-bind="course.price" value="${esc(c.price)}"><span class="c2-help">0 = free</span></div>
    </div>
    <fieldset style="border:0;padding:0;margin:16px 0 0;display:flex;flex-direction:column;gap:8px">
      <legend class="c2-lbl" style="margin-bottom:8px">Certificate</legend>
      ${[
        [
          "AUTO",
          "Issue automatically when a learner completes the course",
          "Learners get their certificate the moment they finish.",
        ],
        [
          "APPROVAL",
          "I review and approve each certificate",
          "Finishing sends a request to your Approvals tab. Learners see “Certificate under review”.",
        ],
        ["NONE", "No certificate", "The course is marked complete with no certificate."],
      ]
        .map(
          ([v, t, d]) => `
        <label class="c2-radio"><input type="radio" name="c2-cert" value="${v}" data-bind="course.cert" ${c.cert === v ? "checked" : ""}><span><b>${t}</b><span class="c2-help">${d}</span></span></label>`,
        )
        .join("")}
      ${c.cert !== "NONE" ? `<div class="c2-field" style="max-width:320px;margin-top:4px"><label for="c2-ms">Minimum average quiz score for a certificate (%) <span class="c2-help">optional</span></label><input id="c2-ms" class="c2-input" type="number" min="1" max="100" data-bind="course.minScore" value="${esc(c.minScore)}" placeholder="e.g. 70"></div>` : ""}
    </fieldset>`
        : ""
    }
  </section>
  <div style="display:flex;flex-direction:column;gap:12px" id="c2-mods">
    ${S.modules.map((m, mi) => moduleCard(m, mi)).join("")}
  </div>
  <div><button class="c2-btn" data-act="addModule">+ Add module</button></div>
  ${S.drafts.length ? `<section class="c2-card"><div class="c2-eyebrow" style="margin-bottom:8px">Your drafts</div>${S.drafts.map((d) => `<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--border);font-size:14px"><b>${esc(d.title)}</b><span class="c2-help">${esc(d.sum)}</span></div>`).join("")}</section>` : ""}
  <div class="c2-foot">
    <div class="c2-sum" id="c2-sum">${summary()}${pr.length ? ` · <span class="c2-attn">${pr.length === 1 ? "1 item needs" : pr.length + " items need"} attention</span>` : ""}</div>
    <button class="c2-btn" data-act="addModule">+ Add module</button>
    <button class="c2-btn pri" data-act="save">Save draft course</button>
  </div>`;
  }
  const summary = () => {
    const ls = S.modules.reduce((a, m) => a + m.lessons.length, 0);
    const rc = order().filter((o) => ruleParts(o.item.rule).length).length;
    return `<b>${plural(S.modules.length, "module")} · ${plural(ls, "lesson")} · ${totalMin()} min · ${plural(rc, "unlock rule")}</b> · ${certLabel[S.course.cert]}`;
  };

  function menu(id, kind, first, last) {
    if (U.menu !== id) return "";
    return `<div class="c2-menu" role="menu" aria-label="Actions">
    <button role="menuitem" data-act="edit" data-id="${id}" data-section="rule">${I.lock} Unlock rule…</button>
    <hr>
    <button role="menuitem" data-act="move" data-id="${id}" data-dir="-1" ${first ? "disabled" : ""}>${I.up} Move up</button>
    <button role="menuitem" data-act="move" data-id="${id}" data-dir="1" ${last ? "disabled" : ""}>${I.down} Move down</button>
    <button role="menuitem" data-act="dup" data-id="${id}">${I.copy} Duplicate</button>
    <hr>
    <button role="menuitem" class="red" data-act="askRemove" data-id="${id}">${I.trash} Remove ${kind}</button>
  </div>`;
  }
  function confirmBox(id) {
    if (U.confirm !== id) return "";
    const m = findModule(id),
      f = findLesson(id);
    const label = m
      ? `Remove '${m.title || "Untitled module"}' and its ${plural(m.lessons.length, "lesson")}?`
      : `Remove '${f.l.title || "Untitled lesson"}'?`;
    return `<div class="c2-confirm" role="alertdialog" aria-label="Confirm removal" style="margin:0 14px 10px">${esc(label)} <span style="flex:1"></span><button class="c2-btn danger" data-act="remove" data-id="${id}">Remove</button><button class="c2-btn" data-act="cancelRemove">Cancel</button></div>`;
  }
  function moduleCard(m, mi) {
    const pr = ruleProblems(m).length + (!m.title.trim() ? 1 : 0) + (!m.lessons.length ? 1 : 0);
    const q = U.quick[m.id];
    return `<article class="c2-mod" data-anchor="${m.id}" aria-label="Module ${mi + 1}">
    <div class="c2-modhead">
      <span class="c2-icon c2-grip" aria-hidden="true" style="margin-top:2px">${I.grip}</span>
      <div class="c2-titlebox">
        <span class="c2-eyebrow">Module ${mi + 1} · ${plural(m.lessons.length, "lesson")} · ${modMin(m)} min${m.drip ? ` · opens day ${esc(m.drip)}` : ""}</span>
        <label class="c2-sr" for="c2-mt-${m.id}">Module ${mi + 1} title</label>
        <input id="c2-mt-${m.id}" class="c2-modtitle" data-bind="mod.${m.id}.title" value="${esc(m.title)}" placeholder="Module title">
        ${m.summary ? `<span class="c2-help">${esc(m.summary)}</span>` : ""}
        <div class="c2-chips">${chips(m)}${pr && !ruleProblems(m).length ? `<span class="c2-attn">Needs attention (${pr})</span>` : ""}</div>
      </div>
      <button class="c2-btn ghost" data-act="edit" data-id="${m.id}" aria-label="Edit module ${mi + 1} details">${I.edit.replace("<svg", '<svg width="15"')} Edit</button>
      <div class="c2-menuwrap"><button class="c2-icon" data-act="menu" data-id="${m.id}" aria-haspopup="menu" aria-expanded="${U.menu === m.id}" aria-label="More actions for module ${mi + 1}">${I.more}</button>${menu(m.id, "module", mi === 0, mi === S.modules.length - 1)}</div>
    </div>
    ${confirmBox(m.id)}
    <div class="c2-lessons" data-mod="${m.id}">
      ${m.lessons.map((l, li) => lessonRow(l, m, mi, li)).join("")}
      ${
        q
          ? `<form class="c2-quick" data-quick="${m.id}" aria-label="Quick add lesson to module ${mi + 1}">
          <div class="c2-field"><label for="c2-qt-${m.id}">Lesson title</label><input id="c2-qt-${m.id}" class="c2-input" data-qbind="${m.id}.title" value="${esc(q.title)}" placeholder="e.g. Composting basics" autocomplete="off"></div>
          <div class="c2-field" style="flex:0 1 150px"><label for="c2-qy-${m.id}">Type</label><select id="c2-qy-${m.id}" class="c2-select" data-qbind="${m.id}.type">${Object.entries(
            TYPES,
          )
            .map(([k, v]) => `<option value="${k}" ${q.type === k ? "selected" : ""}>${v}</option>`)
            .join("")}</select></div>
          <button class="c2-btn pri" type="submit">Add</button><button class="c2-btn" type="button" data-act="quickClose" data-id="${m.id}">Done</button>
          <span class="c2-help" style="flex-basis:100%">Press Enter to add and keep typing the next lesson. Add details later with Edit.</span>
        </form>`
          : `<div><button class="c2-btn ghost" data-act="quickOpen" data-id="${m.id}">+ Add lesson</button></div>`
      }
    </div>
  </article>`;
  }
  function lessonRow(l, m, mi, li) {
    const pr = lessonProblems(l);
    const rp = ruleProblems(l).length;
    const no = `${mi + 1}.${li + 1}`;
    const nonRule = pr.length - rp;
    const isFirst = mi === 0 && li === 0,
      isLast = mi === S.modules.length - 1 && li === m.lessons.length - 1;
    const qo = l.type === "QUIZ" && U.qopen[l.id];
    return `<div class="c2-row" tabindex="0" draggable="true" data-act="edit" data-id="${l.id}" data-drag="${l.id}" aria-label="Lesson ${no}: ${esc(l.title || "untitled")}. Press Enter to edit details.">
      <span class="c2-icon c2-grip" aria-hidden="true" title="Drag to reorder">${I.grip}</span>
      <span class="c2-tico" aria-hidden="true">${I[l.type]}</span>
      <div class="c2-rowmain">
        <span class="c2-eyebrow">Lesson ${no} · ${TYPES[l.type]} · ${Number(l.dur) || 0} min${l.preview ? " · free preview" : ""}${l.required ? "" : " · optional"}</span>
        <span class="c2-rowtitle ${l.title ? "" : "empty"}">${esc(l.title || "Untitled lesson")}</span>
        ${chips(l) || nonRule ? `<div class="c2-chips">${chips(l)}${nonRule ? `<span class="c2-attn">Needs attention (${nonRule})</span>` : ""}</div>` : ""}
      </div>
      ${!l.content && l.type !== "QUIZ" ? `<span class="c2-add" aria-hidden="true">Add details</span>` : ""}
      ${l.type === "QUIZ" ? `<button class="c2-btn ghost" data-act="qtoggle" data-id="${l.id}" aria-expanded="${!!qo}">Questions (${l.quiz.questions.length}) ${qo ? "▴" : "▾"}</button>` : ""}
      <button class="c2-icon" data-act="edit" data-id="${l.id}" aria-label="Edit lesson ${no}">${I.edit}</button>
      <div class="c2-menuwrap"><button class="c2-icon" data-act="menu" data-id="${l.id}" aria-haspopup="menu" aria-expanded="${U.menu === l.id}" aria-label="More actions for lesson ${no}">${I.more}</button>${menu(l.id, "lesson", isFirst, isLast)}</div>
    </div>
    ${U.confirm === l.id ? confirmBox(l.id).replace("margin:0 14px 10px", "margin:0") : ""}
    ${qo ? quizInline(l) : ""}`;
  }
  function quizInline(l) {
    const q = l.quiz;
    return `<div class="c2-quiz" aria-label="Questions for ${esc(l.title)}">
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="c2-eyebrow" style="flex:1">Quiz questions · pass mark ${esc(q.pass)}%</span><button class="c2-btn ghost" data-act="edit" data-id="${l.id}" data-section="quiz">Quiz settings</button></div>
    ${q.questions
      .map(
        (x, qi) => `<div class="c2-q">
      <div style="display:flex;gap:8px;align-items:flex-end"><div class="c2-field" style="flex:1"><label for="c2-q-${x.id}">Question ${qi + 1}</label><input id="c2-q-${x.id}" class="c2-input" data-bind="q.${l.id}.${x.id}.text" value="${esc(x.text)}" placeholder="Type the question"></div>
      <button class="c2-icon" data-act="qdel" data-id="${l.id}" data-q="${x.id}" aria-label="Remove question ${qi + 1}">${I.trash}</button></div>
      <fieldset style="border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:6px"><legend class="c2-lbl" style="margin-bottom:6px">Answer options <span class="c2-help">· select the correct one</span></legend>
      ${x.options
        .map(
          (
            o,
            oi,
          ) => `<div class="c2-opt"><input type="radio" name="c2-cor-${x.id}" aria-label="Mark option ${oi + 1} as correct" data-act="qcorrect" data-id="${l.id}" data-q="${x.id}" data-o="${o.id}" ${x.correct === o.id ? "checked" : ""}>
        <input class="c2-input" aria-label="Option ${oi + 1}" data-bind="o.${l.id}.${x.id}.${o.id}" value="${esc(o.text)}" placeholder="Option ${oi + 1}">
        <button class="c2-icon" data-act="odel" data-id="${l.id}" data-q="${x.id}" data-o="${o.id}" aria-label="Remove option ${oi + 1}" ${x.options.length <= 2 ? "disabled" : ""}>${I.x}</button></div>`,
        )
        .join("")}
      </fieldset>
      <div><button class="c2-btn ghost" data-act="oadd" data-id="${l.id}" data-q="${x.id}">+ Add option</button></div>
    </div>`,
      )
      .join("")}
    <div><button class="c2-btn" data-act="qadd" data-id="${l.id}">+ Add question</button></div>
  </div>`;
  }

  /* ---------- side sheet ---------- */
  function openSheet(id, section) {
    const f = findLesson(id),
      m = findModule(id);
    U.sheet = { id, kind: f ? "lesson" : "module", section };
    U.menu = null;
    U.dirty = false;
    U.discardAsk = false;
    U.draft = clone(f ? f.l : m);
    if (!U.draft.rule)
      U.draft.rule = { prev: false, quiz: null, min: "", approval: false, note: "" };
    renderSheet();
    render();
  }
  function ruleSection(d) {
    const r = d.rule;
    const hasQuiz = ruleParts(r).includes("quiz");
    const quizzes = earlierQuizzes(d.id);
    const pr = ruleProblems(d);
    return `<section class="c2-sec" id="c2-sec-rule" role="group" aria-labelledby="c2-rule-h">
    <div><div class="c2-eyebrow" id="c2-rule-h">Unlock rule</div><p class="c2-help" style="margin:4px 0 0">Every checked rule must be met before learners can open this ${U.sheet.kind}${U.sheet.kind === "module" ? ", and it applies to every lesson inside it" : ""}.</p></div>
    <label class="c2-check"><input type="checkbox" data-d="rule.prev" ${r.prev ? "checked" : ""}> <span><b>Previous step complete</b><br><span class="c2-help">The ${U.sheet.kind === "module" ? "previous module" : "lesson before this one"} must be finished.</span></span></label>
    <label class="c2-check"><input type="checkbox" data-d="rule.quizOn" ${hasQuiz ? "checked" : ""}> <span><b>Pass a quiz</b><br><span class="c2-help">Only quizzes placed earlier in the course can be picked.</span></span></label>
    ${
      hasQuiz
        ? `<div class="c2-sub"><div class="c2-field"><label for="c2-rq">Quiz</label><select id="c2-rq" class="c2-select" data-d="rule.quiz"><option value="">Choose a quiz…</option>${quizzes.map((o) => `<option value="${o.item.id}" ${r.quiz === o.item.id ? "selected" : ""}>${lessonNo(o.item.id)} · ${esc(o.item.title || "Untitled quiz")}</option>`).join("")}</select>${quizzes.length ? "" : '<span class="c2-help">No quiz comes before this item yet.</span>'}</div>
      <div class="c2-field" style="max-width:200px"><label for="c2-rm">Minimum score (%)</label><input id="c2-rm" type="number" min="1" max="100" class="c2-input" data-d="rule.min" value="${esc(r.min)}" placeholder="${(r.quiz && findLesson(r.quiz)?.l.quiz?.pass) || 70}"><span class="c2-help">Defaults to the quiz's pass mark.</span></div></div>`
        : ""
    }
    <label class="c2-check"><input type="checkbox" data-d="rule.approval" ${r.approval ? "checked" : ""}> <span><b>Instructor approval required</b><br><span class="c2-help">Learners press “Request approval” and you decide in the Approvals tab.</span></span></label>
    <div class="c2-field"><label for="c2-rn">Note to learners <span class="c2-help">optional</span></label><input id="c2-rn" class="c2-input" data-d="rule.note" value="${esc(r.note)}" placeholder="e.g. Bring your soil test photo to the session"></div>
    ${pr.length ? `<div class="c2-alert" role="status">${pr.map((p) => `⚠ ${esc(p)}`).join("<br>")}</div>` : ""}
  </section>`;
  }
  function renderSheet() {
    if (!U.sheet) {
      sheetHost.innerHTML = "";
      return;
    }
    const d = U.draft,
      isL = U.sheet.kind === "lesson";
    const flat = order();
    const pos = flat.findIndex((o) => o.item.id === d.id);
    const prev = flat[pos - 1],
      next = flat[pos + 1];
    const name = isL
      ? `Lesson ${lessonNo(d.id)}`
      : `Module ${S.modules.findIndex((m) => m.id === d.id) + 1}`;
    const contentFields = !isL
      ? ""
      : {
          READING: `<div class="c2-field"><label for="c2-sc">Lesson text</label><textarea id="c2-sc" class="c2-text" style="min-height:140px" data-d="content" placeholder="Write the lesson. Headings, lists and images are supported in the full editor.">${esc(d.content)}</textarea></div>`,
          VIDEO: `<div class="c2-field"><span class="c2-lbl">Video file</span><div class="c2-quick" style="justify-content:center;padding:18px;text-align:center"><span class="c2-help">Drag a video here or <b style="color:var(--primary)">browse</b><br>MP4, MOV or WebM · up to 2 GB · scanned, then converted for low data</span></div></div><div class="c2-field"><label for="c2-sc">Transcript or summary</label><textarea id="c2-sc" class="c2-text" data-d="content">${esc(d.content)}</textarea></div>`,
          QUIZ: `<p class="c2-help" style="margin:0">Questions are edited in the outline, under the quiz row.</p>`,
          ASSIGNMENT: `<div class="c2-field"><label for="c2-sc">Assignment brief</label><textarea id="c2-sc" class="c2-text" data-d="content" placeholder="What should learners do and upload?">${esc(d.content)}</textarea></div><div class="c2-field"><label for="c2-sg">Graded by</label><select id="c2-sg" class="c2-select"><option>Instructor</option><option>Peer review</option></select></div>`,
          LIVE: `<div class="c2-grid"><div class="c2-field"><label for="c2-sd">Date and time</label><input id="c2-sd" type="datetime-local" class="c2-input"></div><div class="c2-field"><label for="c2-sl">Join link</label><input id="c2-sl" class="c2-input" placeholder="https://"></div></div><div class="c2-field"><label for="c2-sc">What to prepare</label><textarea id="c2-sc" class="c2-text" data-d="content">${esc(d.content)}</textarea></div>`,
        }[d.type];
    sheetHost.innerHTML = `<div class="c2-scrim" data-sact="close"></div>
  <div class="c2-sheet" role="dialog" aria-modal="true" aria-labelledby="c2-sh-t">
    <div class="c2-shead"><div style="flex:1"><div class="c2-eyebrow">${name}${isL ? ` · ${TYPES[d.type]}` : ""}</div><h3 id="c2-sh-t">Edit details</h3></div>
      <button class="c2-icon" data-sact="close" aria-label="Close without saving">${I.x}</button></div>
    <div class="c2-sbody">
      <section class="c2-sec"><div class="c2-eyebrow">Basics</div>
        <div class="c2-field"><label for="c2-st">${isL ? "Lesson" : "Module"} title</label><input id="c2-st" class="c2-input" data-d="title" value="${esc(d.title)}" placeholder="${isL ? "e.g. Reading your soil" : "e.g. Field practice"}"></div>
        ${
          isL
            ? `<div class="c2-grid"><div class="c2-field"><label for="c2-sy">Type</label><select id="c2-sy" class="c2-select" data-d="type">${Object.entries(
                TYPES,
              )
                .map(
                  ([k, v]) =>
                    `<option value="${k}" ${d.type === k ? "selected" : ""}>${v}</option>`,
                )
                .join("")}</select></div>
          <div class="c2-field"><label for="c2-sm">Duration (minutes)</label><input id="c2-sm" type="number" min="1" class="c2-input" data-d="dur" value="${esc(d.dur)}"></div></div>
          <label class="c2-check"><input type="checkbox" data-d="required" ${d.required ? "checked" : ""}> <span><b>Required for completion</b></span></label>
          <label class="c2-check"><input type="checkbox" data-d="preview" ${d.preview ? "checked" : ""}> <span><b>Free preview</b><br><span class="c2-help">Anyone can open it from the course page.</span></span></label>`
            : `<div class="c2-field"><label for="c2-ss">Summary <span class="c2-help">optional</span></label><textarea id="c2-ss" class="c2-text" data-d="summary">${esc(d.summary)}</textarea></div>
          <div class="c2-field" style="max-width:240px"><label for="c2-sr">Opens after enrolment (days) <span class="c2-help">optional</span></label><input id="c2-sr" type="number" min="0" class="c2-input" data-d="drip" value="${esc(d.drip)}"></div>`
        }
      </section>
      ${isL ? `<section class="c2-sec" id="c2-sec-content"><div class="c2-eyebrow">Content</div>${contentFields}</section>` : ""}
      ${
        isL && d.type === "QUIZ" && d.quiz
          ? `<section class="c2-sec" id="c2-sec-quiz"><div class="c2-eyebrow">Quiz settings</div>
        <div class="c2-grid"><div class="c2-field"><label for="c2-qp">Pass mark (%)</label><input id="c2-qp" type="number" min="1" max="100" class="c2-input" data-d="quiz.pass" value="${esc(d.quiz.pass)}"></div>
        <div class="c2-field"><label for="c2-qa">Attempts allowed</label><input id="c2-qa" type="number" min="1" class="c2-input" data-d="quiz.attempts" value="${esc(d.quiz.attempts)}" placeholder="Unlimited"></div>
        <div class="c2-field"><label for="c2-qm">Time limit (minutes)</label><input id="c2-qm" type="number" min="1" class="c2-input" data-d="quiz.timer" value="${esc(d.quiz.timer)}" placeholder="No limit"></div>
        <div class="c2-field"><label for="c2-qr">Show correct answers</label><select id="c2-qr" class="c2-select" data-d="quiz.reveal">${[
          ["AFTER_PASS", "After passing"],
          ["AFTER_EACH_ATTEMPT", "After each attempt"],
          ["AFTER_FINAL_ATTEMPT", "After the last attempt"],
          ["NEVER", "Never"],
        ]
          .map(
            ([k, v]) =>
              `<option value="${k}" ${d.quiz.reveal === k ? "selected" : ""}>${v}</option>`,
          )
          .join("")}</select></div></div></section>`
          : ""
      }
      ${
        isL
          ? `<section class="c2-sec"><div class="c2-eyebrow">Resources</div><div class="c2-quick" style="justify-content:center;padding:14px;text-align:center"><span class="c2-help">Add worksheets or files learners can download · PDF, DOCX, XLSX up to 50 MB</span></div></section>
      <section class="c2-sec"><div class="c2-eyebrow">Completion rule</div><div class="c2-field"><label for="c2-cr">This lesson counts as complete when…</label><select id="c2-cr" class="c2-select">${{ VIDEO: ["80% of the video is watched"], QUIZ: ["The quiz is passed"], ASSIGNMENT: ["The submission is graded Pass"], LIVE: ["The learner attends or watches the recording"], READING: ["The learner presses “Complete lesson”", "The page is open for at least 1 minute"] }[d.type].map((o) => `<option>${o}</option>`).join("")}</select></div></section>`
          : ""
      }
      ${ruleSection(d)}
    </div>
    ${U.discardAsk ? `<div class="c2-confirm" role="alertdialog" aria-label="Unsaved changes" style="margin:0 18px 10px">You have unsaved changes. <span style="flex:1"></span><button class="c2-btn danger" data-sact="discard">Discard</button><button class="c2-btn" data-sact="keep">Keep editing</button></div>` : ""}
    <div class="c2-sfoot">
      <button class="c2-btn" data-sact="nav" data-id="${prev ? prev.item.id : ""}" ${prev ? "" : "disabled"} aria-label="Save and go to previous item">‹ Previous</button>
      <button class="c2-btn" data-sact="nav" data-id="${next ? next.item.id : ""}" ${next ? "" : "disabled"} aria-label="Save and go to next item">Next ›</button>
      <span style="flex:1"></span>
      <button class="c2-btn" data-sact="close">Cancel</button>
      <button class="c2-btn pri" data-sact="save">Save</button>
    </div>
  </div>`;
    const sec = U.sheet.section && sheetHost.querySelector("#c2-sec-" + U.sheet.section);
    setTimeout(() => {
      if (sec) {
        sec.scrollIntoView({ block: "start" });
        sec.querySelector("input,select")?.focus();
      } else if (!U.keep) sheetHost.querySelector("#c2-st")?.focus();
      U.keep = false;
    }, 30);
    U.sheet.section = null;
  }
  function commitSheet() {
    const d = clone(U.draft);
    const r = d.rule;
    if (r && !r.prev && !ruleParts(r).includes("quiz") && !r.approval) d.rule = null;
    const f = findLesson(d.id);
    if (f) {
      if (d.type === "QUIZ" && !d.quiz) d.quiz = newQuiz();
      f.m.lessons[f.i] = d;
    } else {
      const i = S.modules.findIndex((m) => m.id === d.id);
      d.lessons = S.modules[i].lessons;
      S.modules[i] = d;
    }
  }
  function closeSheet(save) {
    if (!save && U.dirty && !U.discardAsk) {
      U.discardAsk = true;
      renderSheetKeep();
      setTimeout(() => sheetHost.querySelector('[data-sact="discard"]')?.focus(), 60);
      return;
    }
    U.discardAsk = false;
    if (save) commitSheet();
    const id = U.sheet.id;
    U.sheet = null;
    U.draft = null;
    U.dirty = false;
    renderSheet();
    U.focusAfter = findLesson(id)
      ? `[data-drag="${id}"]`
      : `[aria-label^="Edit module"][data-id="${id}"]`;
    if (U.problems) U.problems = allProblems();
    render();
  }
  sheetHost.addEventListener("click", (e) => {
    const b = e.target.closest("[data-sact]");
    if (!b) return;
    const a = b.dataset.sact;
    if (a === "close") closeSheet(false);
    if (a === "discard") {
      U.dirty = false;
      closeSheet(false);
    }
    if (a === "keep") {
      U.discardAsk = false;
      renderSheetKeep();
    }
    if (a === "save") closeSheet(true);
    if (a === "nav" && b.dataset.id) {
      commitSheet();
      openSheet(b.dataset.id);
    }
  });
  function setPath(obj, path, val) {
    const ks = path.split(".");
    let o = obj;
    ks.slice(0, -1).forEach((k) => (o = o[k]));
    o[ks.at(-1)] = val;
  }
  sheetHost.addEventListener("input", (e) => {
    const el = e.target;
    const p = el.dataset.d;
    if (!p) return;
    U.dirty = true;
    let v = el.type === "checkbox" ? el.checked : el.value;
    if (p === "rule.quizOn") {
      U.draft.rule.quiz = v ? earlierQuizzes(U.draft.id).at(-1)?.item.id || "" : null;
      renderSheetKeep();
      return;
    }
    setPath(U.draft, p, v);
    if (p === "type" && v === "QUIZ" && !U.draft.quiz) U.draft.quiz = newQuiz();
    if (["type", "rule.prev", "rule.approval", "rule.quiz", "rule.min"].includes(p))
      renderSheetKeep();
  });
  function renderSheetKeep() {
    const sb = sheetHost.querySelector(".c2-sbody");
    const top = sb ? sb.scrollTop : 0;
    const fid = document.activeElement?.id;
    U.keep = true;
    renderSheet();
    const nb = sheetHost.querySelector(".c2-sbody");
    if (nb) {
      nb.scrollTop = top;
      setTimeout(() => {
        nb.scrollTop = top;
        fid && document.getElementById(fid)?.focus();
      }, 40);
    }
  }
  const onKey = (e) => {
    if (!root.isConnected) return;
    if (e.key === "Escape") {
      if (U.sheet) {
        e.preventDefault();
        closeSheet(false);
      } else if (U.menu) {
        const id = U.menu;
        U.menu = null;
        U.focusAfter = `[data-act="menu"][data-id="${id}"]`;
        render();
      } else if (U.confirm) {
        U.confirm = null;
        render();
      }
    }
    if (e.key === "Tab" && U.sheet) {
      const f = [...sheetHost.querySelectorAll("button:not([disabled]),input,select,textarea")];
      if (!f.length) return;
      const first = f[0],
        last = f.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  document.addEventListener("keydown", onKey);

  /* ---------- other tabs ---------- */
  function approvalsTab() {
    const sec = (kind, title) => {
      const list = S.approvals.filter((a) => a.kind === kind);
      const pend = list.filter((a) => a.status === "PENDING");
      return `<section class="c2-card"><div style="display:flex;align-items:center;gap:8px;margin-bottom:10px"><span class="c2-eyebrow" style="flex:1">${title} · ${pend.length} pending</span>${pend.length > 1 ? `<button class="c2-btn" data-act="apprAll" data-k="${kind}">Approve all ${pend.length}</button>` : ""}</div>
    <div style="display:flex;flex-direction:column;gap:8px">${list
      .map(
        (
          a,
        ) => `<div class="c2-appr"><span class="c2-av" style="background:${a.col}">${a.ini}</span><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
      <div><b>${a.name}</b> <span class="c2-help">· ${a.when}</span></div><div style="font-size:14px">${esc(a.what)} in <i>${esc(S.course.title)}</i></div>
      ${
        a.status === "PENDING"
          ? `<div class="c2-field"><label for="c2-an-${a.id}">Note to learner <span class="c2-help">optional</span></label><input id="c2-an-${a.id}" class="c2-input" data-anote="${a.id}" value="${esc(a.note)}"></div>
      <div style="display:flex;gap:8px"><button class="c2-btn pri" data-act="appr" data-id="${a.id}" data-s="APPROVED">Approve</button><button class="c2-btn" data-act="appr" data-id="${a.id}" data-s="REJECTED">Reject</button></div>`
          : `<div style="display:flex;gap:8px;align-items:center"><span class="c2-chip ${a.status === "APPROVED" ? "ok" : "warn"}">${a.status === "APPROVED" ? "Approved" : "Rejected"}</span>${a.note ? `<span class="c2-help">“${esc(a.note)}”</span>` : ""}<button class="c2-btn ghost" data-act="appr" data-id="${a.id}" data-s="PENDING">Undo</button></div>`
      }
    </div></div>`,
      )
      .join("")}</div></section>`;
    };
    return sec("unlock", "Unlock requests") + sec("cert", "Certificate requests");
  }
  function previewTab() {
    const reasons = (item) => {
      const r = item.rule,
        out = [];
      if (!r) return out;
      if (r.prev) out.push("Finish the previous step first.");
      if (ruleParts(r).includes("quiz")) {
        const f = r.quiz && findLesson(r.quiz);
        out.push(
          `Pass '${f ? f.l.title : "a quiz"}' with ${r.min || (f && f.l.quiz?.pass) || 70}% or more.`,
        );
      }
      if (r.approval) out.push("Needs your instructor's approval.");
      return out;
    };
    const items = S.modules.map((m, mi) => {
      const mr = reasons(m);
      const mLocked = mr.length > 0;
      return {
        m,
        mi,
        mLocked,
        mr,
        ls: m.lessons.map((l, li) => ({
          l,
          li,
          lr: reasons(l),
          locked: mLocked || reasons(l).length > 0,
        })),
      };
    });
    const first = items
      .flatMap((x) => x.ls.map((y) => ({ ...y, m: x.m, mi: x.mi, mr: x.mr })))
      .find((y) => y.locked);
    const total = items.reduce((a, x) => a + x.ls.length, 0);
    return `<div class="c2-pv">
    <aside class="c2-card" aria-label="Course outline" style="padding:14px">
      <div class="c2-eyebrow">Your progress</div><div style="height:6px;background:var(--muted);border-radius:9px;margin:8px 0"></div>
      <div class="c2-help" style="margin-bottom:8px">0 of ${total} lessons complete · 0%</div>
      ${items
        .map(
          (
            x,
          ) => `<div style="margin-top:10px"><div class="c2-eyebrow" style="display:flex;gap:6px;align-items:center">${x.mLocked ? `<span style="width:12px;display:inline-block">${I.lock}</span>` : ""}Module ${x.mi + 1}</div><div style="font-weight:600;font-size:14px;margin:2px 0 4px">${esc(x.m.title || "Untitled module")}</div>
        ${x.ls.map((y) => `<div class="c2-pvitem" style="${y.locked ? "opacity:.6" : ""}">${y.locked ? I.lock : I.circle}<span>${esc(y.l.title || "Untitled lesson")}${y.locked ? " · locked" : ""}</span></div>`).join("")}</div>`,
        )
        .join("")}
    </aside>
    <section class="c2-card">
      ${
        first
          ? `<div class="c2-eyebrow">Module ${first.mi + 1} · Lesson ${first.mi + 1}.${first.li + 1}</div><h3 style="font-family:'Plus Jakarta Sans';font-size:22px;margin:6px 0 10px">${esc(first.l.title || "Untitled lesson")}</h3>
        <div class="c2-alert" style="display:flex;gap:10px"><span style="width:18px;flex:none;color:oklch(48% .16 30)">${I.lock}</span><div><b>This ${first.mr.length ? "module" : "lesson"} is locked</b><ul>${[...first.mr, ...first.lr].map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
        ${[first.m.rule?.note, first.l.rule?.note]
          .filter(Boolean)
          .map(
            (n) =>
              `<div class="c2-note" style="margin-top:10px">Note from your instructor: ${esc(n)}</div>`,
          )
          .join("")}
        ${first.l.rule?.approval || first.m.rule?.approval ? `<div style="margin-top:12px"><button class="c2-btn pri">Request approval</button></div>` : ""}
        <p class="c2-help" style="margin-top:14px">Preview shows the first locked step for a new learner. Certificate on finishing: <b>${certLabel[S.course.cert].replace("Certificate: ", "")}</b>.</p>`
          : `<p>Nothing is locked in this course.</p>`
      }
    </section></div>`;
  }

  /* ---------- events ---------- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b || !root.contains(b)) {
      if (U.menu && !e.target.closest(".c2-menuwrap")) {
        U.menu = null;
        render();
      }
      return;
    }
    const a = b.dataset.act,
      id = b.dataset.id;
    if (b.classList.contains("c2-row") && e.target.closest("input,select,.c2-menuwrap")) return;
    if (a !== "qcorrect") e.preventDefault();
    switch (a) {
      case "tab":
        U.tab = b.dataset.k;
        U.menu = null;
        break;
      case "toggleSettings":
        U.settingsOpen = !U.settingsOpen;
        break;
      case "menu":
        e.stopPropagation();
        U.menu = U.menu === id ? null : id;
        render();
        setTimeout(() => root.querySelector(".c2-menu button:not([disabled])")?.focus(), 0);
        return;
      case "edit":
        openSheet(id, b.dataset.section);
        return;
      case "qtoggle":
        U.qopen[id] = !U.qopen[id];
        break;
      case "move":
        move(id, Number(b.dataset.dir));
        U.menu = null;
        U.focusAfter = `[data-act="menu"][data-id="${id}"]`;
        break;
      case "dup":
        dup(id);
        U.menu = null;
        break;
      case "askRemove":
        U.confirm = id;
        U.menu = null;
        U.focusAfter = ".c2-confirm .c2-btn.danger";
        break;
      case "cancelRemove":
        U.confirm = null;
        break;
      case "remove":
        remove(id);
        U.confirm = null;
        break;
      case "addModule": {
        const m = {
          id: uid("m"),
          title: "",
          summary: "",
          drip: "",
          rule: null,
          lessons: [
            {
              id: uid("l"),
              title: "",
              type: "READING",
              dur: 5,
              required: true,
              preview: false,
              content: "",
              rule: null,
            },
          ],
        };
        S.modules.push(m);
        U.focusAfter = `#c2-mt-${m.id}`;
        break;
      }
      case "quickOpen":
        U.quick[id] = { title: "", type: "READING" };
        U.focusAfter = `#c2-qt-${id}`;
        break;
      case "quickClose":
        delete U.quick[id];
        break;
      case "goto":
        gotoItem(id);
        return;
      case "save":
        save();
        break;
      case "qadd": {
        const q = findLesson(id).l.quiz;
        const nq = {
          id: uid("q"),
          text: "",
          options: [
            { id: uid("o"), text: "" },
            { id: uid("o"), text: "" },
          ],
          correct: null,
        };
        q.questions.push(nq);
        U.focusAfter = `#c2-q-${nq.id}`;
        break;
      }
      case "qdel": {
        const q = findLesson(id).l.quiz;
        q.questions = q.questions.filter((x) => x.id !== b.dataset.q);
        break;
      }
      case "oadd": {
        const x = findLesson(id).l.quiz.questions.find((x) => x.id === b.dataset.q);
        x.options.push({ id: uid("o"), text: "" });
        break;
      }
      case "odel": {
        const x = findLesson(id).l.quiz.questions.find((x) => x.id === b.dataset.q);
        x.options = x.options.filter((o) => o.id !== b.dataset.o);
        if (x.correct === b.dataset.o) x.correct = null;
        break;
      }
      case "qcorrect": {
        const x = findLesson(id).l.quiz.questions.find((x) => x.id === b.dataset.q);
        x.correct = b.dataset.o;
        break;
      }
      case "appr": {
        const ap = S.approvals.find((x) => x.id === id);
        ap.status = b.dataset.s;
        if (ap.status === "PENDING") ap.note = "";
        break;
      }
      case "apprAll":
        S.approvals
          .filter((x) => x.kind === b.dataset.k && x.status === "PENDING")
          .forEach((x) => (x.status = "APPROVED"));
        break;
      default:
        return;
    }
    if (U.problems) U.problems = allProblems().length ? allProblems() : null;
    render();
  });
  root.addEventListener("keydown", (e) => {
    const row = e.target.closest(".c2-row");
    if (row && e.target === row && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      openSheet(row.dataset.id);
    }
    if (e.target.closest(".c2-menu") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      const bs = [...e.target.closest(".c2-menu").querySelectorAll("button:not([disabled])")];
      const i = bs.indexOf(document.activeElement);
      bs[(i + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length].focus();
    }
  });
  root.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-quick]");
    if (!f) return;
    e.preventDefault();
    const mid = f.dataset.quick,
      q = U.quick[mid];
    if (!q.title.trim()) {
      f.querySelector("input").focus();
      return;
    }
    const l = {
      id: uid("l"),
      title: q.title.trim(),
      type: q.type,
      dur: q.type === "QUIZ" ? 5 : 10,
      required: true,
      preview: false,
      content: "",
      rule: null,
    };
    if (q.type === "QUIZ") l.quiz = newQuiz();
    findModule(mid).lessons.push(l);
    U.quick[mid] = { title: "", type: q.type };
    U.focusAfter = `#c2-qt-${mid}`;
    render();
  });
  root.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.qbind) {
      const [mid, k] = el.dataset.qbind.split(".");
      U.quick[mid][k] = el.value;
      return;
    }
    if (el.dataset.anote) {
      S.approvals.find((x) => x.id === el.dataset.anote).note = el.value;
      return;
    }
    const p = el.dataset.bind;
    if (!p) return;
    const v = el.value;
    const ks = p.split(".");
    if (ks[0] === "course") {
      S.course[ks[1]] = v;
      if (ks[1] === "cert") {
        render();
        return;
      }
    }
    if (ks[0] === "mod") findModule(ks[1]).title = v;
    if (ks[0] === "q") findLesson(ks[1]).l.quiz.questions.find((x) => x.id === ks[2]).text = v;
    if (ks[0] === "o")
      findLesson(ks[1])
        .l.quiz.questions.find((x) => x.id === ks[2])
        .options.find((o) => o.id === ks[3]).text = v;
    const sm = root.querySelector("#c2-sum");
    if (sm) {
      const pr = allProblems();
      sm.innerHTML =
        summary() +
        (pr.length
          ? ` · <span class="c2-attn">${pr.length === 1 ? "1 item needs" : pr.length + " items need"} attention</span>`
          : "");
    }
  });

  /* drag and drop for lessons */
  root.addEventListener("dragstart", (e) => {
    const r = e.target.closest("[data-drag]");
    if (!r) return;
    U.dragId = r.dataset.drag;
    r.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", U.dragId);
  });
  root.addEventListener("dragend", () => {
    U.dragId = null;
    root.querySelectorAll(".dragging,.drop").forEach((x) => x.classList.remove("dragging", "drop"));
  });
  root.addEventListener("dragover", (e) => {
    if (!U.dragId) return;
    const r = e.target.closest("[data-drag],[data-mod]");
    if (!r) return;
    e.preventDefault();
    root.querySelectorAll(".drop").forEach((x) => x.classList.remove("drop"));
    const row = e.target.closest("[data-drag]");
    row && row.classList.add("drop");
  });
  root.addEventListener("drop", (e) => {
    if (!U.dragId) return;
    e.preventDefault();
    const src = findLesson(U.dragId);
    if (!src) return;
    const row = e.target.closest("[data-drag]");
    const list = e.target.closest("[data-mod]");
    const [l] = src.m.lessons.splice(src.i, 1);
    if (row && row.dataset.drag !== l.id) {
      const t = findLesson(row.dataset.drag);
      t.m.lessons.splice(t.i, 0, l);
    } else if (list) {
      findModule(list.dataset.mod).lessons.push(l);
    } else src.m.lessons.splice(src.i, 0, l);
    U.dragId = null;
    if (U.problems) U.problems = allProblems();
    render();
  });

  /* ---------- mutations ---------- */
  function move(id, dir) {
    const mi = S.modules.findIndex((m) => m.id === id);
    if (mi >= 0) {
      const j = mi + dir;
      if (j < 0 || j >= S.modules.length) return;
      [S.modules[mi], S.modules[j]] = [S.modules[j], S.modules[mi]];
      return;
    }
    const f = findLesson(id);
    const m = f.m,
      i = f.i,
      k = S.modules.indexOf(m);
    if (dir < 0 && i === 0) {
      if (k === 0) return;
      m.lessons.splice(i, 1);
      S.modules[k - 1].lessons.push(f.l);
      return;
    }
    if (dir > 0 && i === m.lessons.length - 1) {
      if (k === S.modules.length - 1) return;
      m.lessons.splice(i, 1);
      S.modules[k + 1].lessons.unshift(f.l);
      return;
    }
    [m.lessons[i], m.lessons[i + dir]] = [m.lessons[i + dir], m.lessons[i]];
  }
  function fresh(o) {
    const c = clone(o);
    c.id = uid(c.lessons ? "m" : "l");
    if (c.title) c.title += " (copy)";
    if (c.lessons)
      c.lessons = c.lessons.map((l) => {
        const x = clone(l);
        x.id = uid("l");
        return x;
      });
    if (c.quiz)
      c.quiz.questions.forEach((q) => {
        q.id = uid("q");
        const map = {};
        q.options.forEach((o) => {
          const n = uid("o");
          map[o.id] = n;
          o.id = n;
        });
        q.correct = map[q.correct] || null;
      });
    return c;
  }
  function dup(id) {
    const mi = S.modules.findIndex((m) => m.id === id);
    if (mi >= 0) {
      S.modules.splice(mi + 1, 0, fresh(S.modules[mi]));
      return;
    }
    const f = findLesson(id);
    f.m.lessons.splice(f.i + 1, 0, fresh(f.l));
  }
  function remove(id) {
    const mi = S.modules.findIndex((m) => m.id === id);
    if (mi >= 0) {
      S.modules.splice(mi, 1);
      return;
    }
    const f = findLesson(id);
    f.m.lessons.splice(f.i, 1);
  }
  function gotoItem(id) {
    if (id === "course") {
      U.settingsOpen = true;
      render();
      root
        .querySelector('[data-anchor="course"]')
        .scrollIntoView({ behavior: "smooth", block: "center" });
      root.querySelector("#c2-ct")?.focus();
      return;
    }
    openSheet(id);
  }
  function save() {
    const pr = allProblems();
    if (pr.length) {
      U.problems = pr;
      U.saved = null;
      setTimeout(
        () =>
          root.querySelector(".c2-alert")?.scrollIntoView({ behavior: "smooth", block: "center" }),
        20,
      );
      return;
    }
    U.problems = null;
    const sum = `${S.course.category} · ${S.course.format} · ${Number(S.course.price) ? "KSh " + Number(S.course.price).toLocaleString() : "Free"} · ${summary().replace(/<[^>]+>/g, "")}`;
    U.saved = { title: S.course.title, sum };
    S.drafts.unshift({ title: S.course.title, sum });
    setTimeout(
      () =>
        root.querySelector(".c2-success")?.scrollIntoView({ behavior: "smooth", block: "center" }),
      20,
    );
  }
  render();
  return {
    getState: () => clone(S),
    destroy: () => {
      document.removeEventListener("keydown", onKey);
      sheetHost.remove();
      root.remove();
    },
  };
}

window.mountCourseBuilder = mountCourseBuilder;
```
