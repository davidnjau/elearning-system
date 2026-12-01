# Page build prompts

Extracted from `CENTOP Academy — Implementation Pack.md` (now retired — see CLAUDE.md). Kickoff porting rules (Part 1) plus one build prompt per route (Part 2, 18 pages). Each page prompt names its phase, the exact files to copy UI from (in `reference/lovable/`), what changes from the prototype, which API endpoints it needs, and its acceptance checks.

# Part 1. Kickoff prompt (front end + back end)

```markdown
# ROLE

You are a senior full-stack engineer and product designer. Build CENTOP ACADEMY for real: the TanStack Start web app (UI/UX) and the NestJS API, worker and file gateway, as specified in the attached Build spec (main prompt + add-on prompt v3). Stack and rules in the Build spec are final; do not ask me to confirm them.

# SOURCES OF TRUTH (in this order)

1. Build spec (Part 3): behaviour, data model, API, security, storage, payments, phases, acceptance criteria.
2. Page prompts (Part 2): per-page scope, the changes from the prototype, states and endpoints.
3. Course builder reference (Part 3, `course-builder.css` + `course-builder.js`): the APPROVED design for the /teach builder. It replaces the prototype's `components/course-builder.tsx` layout.
4. Exported Lovable UI (Part 4 / `/reference/lovable/src`): the exact look of every other page: markup, class names, copy tone, design tokens, breakpoints. Copy it; do not redesign.
5. Standalone replicas (Part 5 / `/reference/standalone`): the rendered result to match pixel for pixel.

# HOW TO PORT THE UI

- Copy `styles.css`, `dashboard.css` and `learning.css` into `packages/ui/src/styles/` unchanged (Tailwind v4, tokens in `:root` and `.dark`). Import them once in `apps/web/src/routes/__root.tsx`. Self-host Plus Jakarta Sans (500–800) and DM Sans (400–700) with @fontsource instead of the Google Fonts link. Keep `em, i { font-style: normal }` and Georgia for accent words.
- Copy `components/ui/*` (shadcn new-york) into `packages/ui`, and `academy-ui.tsx` and `feature-ui.tsx` into `packages/ui/src/academy/`. Keep the component names and props, but remove every "Sample" label, `SampleBadge`, persona picker and `DemoEnrollButton` simulation. Real data comes from the API.
- Each prototype route file becomes a thin TanStack Start route (`loader` + `head()` + component) in `apps/web/src/routes/`, plus a feature folder in `apps/web/src/features/<feature>/` holding the components, hooks (TanStack Query hooks from the generated API client) and tests.
- Replace `SampleLearnerProvider` and `useSampleLearner` with `useSession()` (current user + roles from GET /api/v1/me, SSR-hydrated). Replace every function in `lib/academy-data.ts`, `academy-features.ts`, `learner-data.ts` and `admin-data.ts` with API calls. Move the logic in `lib/course-access.ts` and `lib/course-builder.ts` into the API domain layer (`evaluateGates`, `validateCurriculum`, moveItem/duplicate helpers) and keep their existing unit tests as the starting test suite (extend them as the add-on says).
- Keep the existing Vitest tests passing where the behaviour is unchanged. Rewrite tests that assert sample behaviour.
- Fix every bug in the teardown's "Bugs" list while porting: one session for all roles; certificate codes tied to the right holder; counts and durations computed; correct plurals with Intl.PluralRules; accessible names on every button; alt text on every content image; the nav must not wrap at ~880px.

# ORDER OF WORK

Follow the 9 phases in Build spec section 12. Inside each phase, build pages in the order of the page prompts. Each page is done only when: it matches the standalone replica at 1280px and 390px (visual test), its states (loading skeleton, empty, error, signed-out, no-permission) exist, it passes axe, its API endpoints have tests, and its acceptance checks pass.

# DELIVERY RULES

- After each page or phase, list what was built, the commands to run it (`docker compose up`, `pnpm dev`), and what is next.
- No sample, simulated or persona-picker behaviour may remain at the end.
- Never put business rules in the web app. The API decides access, prices, completion, gates and certificates.
```

---

# Part 2. Page prompts

Every page prompt follows the same pattern. **Copy UI from** names the exported files to port. **Change** lists what differs from the prototype. **Data** names the API endpoints (all under `/api/v1`, defined in the Build spec). **States** and **Done when** are the acceptance checks.

## 2.0 App shell, design system and shared components (Phase 1)

```markdown
# PAGE PROMPT 2.0: App shell, design system, shared components

Copy UI from: src/styles.css, src/dashboard.css, src/learning.css, src/components/academy-ui.tsx (SiteHeader, SiteFooter, PageFrame, SectionHeading, CourseCard, LessonAccordion, SkillList, ContactForm), src/components/feature-ui.tsx (FeatureNav, FeatureHeading, featureHead), src/components/ui/*, src/routes/__root.tsx (NotFoundComponent, ErrorComponent, head links), src/router.tsx, components.json. Visual reference: standalone/index.html header + footer, standalone/sign-in-dialog.html, standalone/404.html.
Build:

- packages/ui with the three CSS files (unchanged tokens; add `--warning` and `--success` tokens and their dark values), self-hosted fonts, shadcn components, and the academy components. Storybook (or Ladle) page per component with light/dark.
- apps/web root layout: SiteHeader (logo, Explore courses, My learning, Community, Instructors, Sign in / avatar menu, "Find your course" CTA), FeatureNav sub-nav on signed-in areas (My learning, Certificates, Verify, Community, Instructors, Instructor studio when INSTRUCTOR, Admin when ADMIN), SiteFooter (newsletter double opt-in via POST /newsletter, links, socials).
- Mobile nav: the prototype toggles `.desktop-nav.mobile-nav-open` under 760px; use a shadcn Sheet with the same items, focus trap and close on route change. Fix the ~880px wrap by switching to the sheet below 1024px.
- Avatar menu (signed in): name, roles, My learning, Account, Instructor studio / Admin by role, Sign out (POST /auth/logout).
- Toasts with sonner (same position and style as app.js `centopToast`).
- head(): title, description, canonical, Open Graph, Twitter card on every route (use featureHead as the helper).
  Change: remove SampleBadge, the "Sample content" pills, the sample sign-in dialog and SampleLoginChoices. Sign in goes to /sign-in?redirect=<current>.
  Data: GET /me (session), POST /newsletter, POST /auth/logout.
  States: signed out / signed in / roles; offline banner (PWA); reduced motion.
  Done when: header, footer and nav match standalone/index.html at 1280/1024/760/390px; keyboard and screen-reader pass; no hard-coded colours outside tokens.
```

## 2.1 Home `/` (Phase 1)

```markdown
# PAGE PROMPT 2.1: Home

Copy UI from: src/routes/index.tsx, styles.css (hero, stats, story, instructors, partners, testimonial, articles, newsletter), academy-ui CourseCard. Visual reference: standalone/index.html.
Change: stats strip shows live numbers from the API (learners, published courses, certificates issued, countries), cached 15 min; remove "Sample preview", "Illustrative sample numbers" and "A sample learning moment" wording; featured courses = 3 admin-picked published courses; instructors = featured instructor profiles; field notes = latest 3 articles linking to /articles/$slug; partners and testimonial managed in /admin (site content). Every image gets real alt text and width/height.
Data: GET /home (stats, featured courses, instructors, partners, testimonial, latest articles) with `Cache-Control: public, s-maxage=300, stale-while-revalidate=86400`.
States: skeletons for each section while streaming; if a section has no content it is hidden, not empty.
Done when: matches standalone/index.html; LCP < 2.5 s on Fast 3G; Lighthouse SEO 100.
```

## 2.2 Catalogue `/courses` (Phase 1)

```markdown
# PAGE PROMPT 2.2: Catalogue

Copy UI from: src/routes/courses.index.tsx, styles.css "Course catalogue" section, CourseCard. Visual reference: standalone/courses.html.
Keep: hero band, search box, six filters (learning path, format, price Free/Paid, level, language, duration <4h / 4–6h / >6h), results count, "Clear" only while a filter is active, empty state "No exact matches this time." + "Clear filters".
Change:

- All search, filter, sort and page state lives in typed URL search params (`validateSearch` with Zod), so results are shareable and back-button safe.
- Search uses Meilisearch with typo tolerance ("farmng" finds farming) and facet counts next to each filter option.
- Fix the copy: heading "A little something for everyone." when unfiltered, otherwise "1 match" / "N matches" via Intl.PluralRules (the prototype says "Your match(es) is here.").
- Add sort (Most popular, Newest, Price low–high, Rating) and cursor pagination ("Load more").
- Language filter lists real course languages (en, sw, fr).
  Data: GET /courses?q&category&format&price&level&language&duration&sort&cursor (facets included), cached 5 min for facet counts.
  States: skeleton cards on first load and while filtering (keep previous results visible, dimmed); empty; error with retry.
  Done when: matches standalone/courses.html; every filter combination round-trips through the URL; axe passes.
```

## 2.3 Course detail `/courses/$slug` (Phase 1, enrol button wired in Phase 3)

```markdown
# PAGE PROMPT 2.3: Course detail

Copy UI from: src/routes/courses.$slug.tsx, styles.css "Course details" section, ui/accordion, Badge, SkillList, LessonAccordion. Visual reference: standalone/course-detail.html.
Keep: breadcrumb, rating + learner count, instructor link, gallery, outcomes, useful details, audience, curriculum accordion (single-open, collapsible), FAQ accordion, sticky enroll card, related courses, "Course unavailable" for unknown slugs (as a real 404 with the brand style).
Change:

- Module and lesson counts, lesson durations and module totals are COMPUTED from the curriculum (fixes 16 vs 12 lessons and 33 vs 42 min). Module titles come from data (no "Module 4" placeholder).
- Lesson rows show the lesson type icon (Reading, Video, Audio, Quiz, Assignment, Field task, Live) and duration; free-preview lessons have a "Preview" button that opens the lesson in a dialog; locked lessons show a lock with the reason from the course's unlock rules only after enrolment.
- Certificate badge from the course's certificateMode: "Certificate of completion" (AUTO), "Certificate after instructor review" (INSTRUCTOR_APPROVAL), none (NONE).
- Enroll card: price (KSh, optional USD), "Enroll now" -> /checkout/$slug, or "Continue learning" -> /learn/$slug when enrolled, or "Enroll for free" for free courses (POST /enrollments directly). Org-seat learners see "Assigned by <org>".
- Reviews from verified enrollees only, with rating breakdown.
- Add Course JSON-LD and Open Graph image; alt text on every gallery image.
  Data: GET /courses/$slug, GET /courses/$slug/curriculum, GET /courses/$slug/reviews, GET /me/enrollments/$courseId (if signed in).
  States: skeleton; 404; signed-out vs enrolled vs not enrolled; DEACTIVATED course returns 404 publicly.
  Done when: matches standalone/course-detail.html; counts equal the sum of lessons; JSON-LD validates.
```

## 2.4 Sign in, sign up, OTP, password reset (new, Phase 2)

```markdown
# PAGE PROMPT 2.4: Auth pages

No prototype page exists (the prototype used a sample-learner dialog: see standalone/sign-in-dialog.html for its look). Build /sign-in, /sign-up, /verify-otp, /forgot-password, /reset-password in the same style: centred card on the cream background, FeatureHeading-style eyebrow + headline with a Georgia accent word ("Welcome _back._"), shadcn Input/Label/Button, pill buttons.

- Sign in: tabs "Phone" (E.164 with Kenya default +254, sends OTP) and "Email" (email + password), plus "Continue with Google". Redirects to `redirect` param or /dashboard.
- Sign up: name, phone or email, password (if email), consent checkboxes (terms, privacy; marketing optional), then OTP/email verification.
- OTP: 6-digit input-otp, resend after 60 s, 5 attempts, clear errors.
- Forgot/reset password with email link.
- Account linking: signing in with Google using an email that exists links after password confirmation.
  Data: POST /auth/otp/send, POST /auth/otp/verify, POST /auth/register, POST /auth/login, GET /auth/google, POST /auth/password/forgot, POST /auth/password/reset, POST /auth/logout. Cookies are httpOnly (see Build spec workflow A).
  States: rate-limited ("Try again in 4 min"), wrong code, expired code, network error.
  Done when: every flow passes Playwright, including SSR refresh staying signed in on every page (fixes bug 1).
```

## 2.5 Checkout `/checkout/$slug` (Phase 3)

```markdown
# PAGE PROMPT 2.5: Checkout

Copy UI from: src/routes/checkout.$slug.tsx, learning.css (checkout, .checkout-outcome), FeatureHeading. Visual reference: standalone/checkout.html, checkout-success.html, checkout-failed.html.
Keep: order summary card (course, fee, currency, total), Mobile money / Card toggle, outcome panel for success / failed / cancelled, "Start learning" + "My learning" after success, free-course path.
Change:

- Requires sign-in (redirect to /sign-in?redirect=…). Remove persona picker and "Simulate payment / failure" buttons.
- Coupon or sponsor code field with live price update.
- Mobile money: phone number (prefilled from profile) -> "Pay KSh X with M-Pesa" -> "Check your phone" screen with a 120 s countdown, status over SSE (fallback polling every 3 s), "Resend prompt" after expiry, and "Use a different number".
- Card / Airtel Money via Paystack (or Flutterwave) hosted checkout; return URL lands on the same outcome panel.
- Already enrolled: skip straight to the "Start learning" state.
- Receipt email + SMS on success; receipt link shown in the panel.
  Data: POST /orders (Idempotency-Key), POST /payments/mpesa/stk, GET /payments/$orderId/status (+ SSE), POST /coupons/validate, POST /enrollments (free).
  States: pending, success, failed (with provider reason), cancelled, expired, network error; double-click safe.
  Done when: matches the three standalone files; M-Pesa sandbox E2E passes; refresh during "Check your phone" resumes correctly.
```

## 2.6 Course player `/learn/$slug/$lessonId` (Phase 4, gates and quizzes per add-on Part A)

```markdown
# PAGE PROMPT 2.6: Course player

Copy UI from: src/routes/learn.$slug.tsx, learning.css (lesson player, outline, locked lessons), ui/progress, FeatureNav. Visual reference: standalone/learn.html, learn-complete.html.
Keep: lesson title, type + duration, media area, body, "Bring the idea into practice" checklist, field-note textarea, Previous / Complete lesson / Next, sidebar outline with % progress and "x of y" copy, lock reasons + note to learners + "Request approval" / "Requested", 100% state with "View certificate".
Change:

- URL includes the lesson id; default redirect to the next incomplete unlocked lesson.
- Lesson types: VIDEO (hls.js, resume position, captions, speed, 240p/data-saver), AUDIO, READING (rich text), QUIZ (quiz player below), ASSIGNMENT and FIELD_TASK (text + upload with the shared upload component, rubric, status), LIVE (time in the learner's timezone, join link, recording).
- Completion follows the lesson's completion rule from the API (e.g. video >= 80% watched); "Complete lesson" only appears for rules that need it.
- Field notes autosave (debounced 1 s, offline queue) with "Saved" status.
- Locks come from GET /learn/$slug/outline; the API never returns content for locked lessons (403 LESSON_LOCKED with reasons). Reasons copy exactly as add-on A6; approval states Request approval / Requested · waiting / declined with note + Ask again; live unlock via SSE.
- Quiz player (add-on A6): start screen, one question per screen on mobile / all on desktop, timer with auto-submit, review, results with score, pass/fail, attempts left, next attempt time, answers per revealAnswers.
- Completion screen by certificate mode: ready / under review / declined with note + Ask again / course complete (no certificate); min-score shortfall lists quizzes to retake.
- Downloadable resources via signed gateway URLs; "Download for offline" (PWA).
- Per-lesson Q&A tab (threads scoped to the lesson).
- Access denied states (add-on B10): deactivated course, access ended, subscription ended, seat ended.
  Data: GET /learn/$slug/outline, GET /lessons/$id, PUT /progress/heartbeat, POST /progress/complete, PUT /notes/$lessonId, POST /quizzes/$id/attempts, POST /attempts/$id/submit, POST /gates/$gateId/requests, GET /enrollments/$id/certificate-status, GET /assets/$id/access.
  Done when: matches standalone/learn.html and learn-complete.html; the gating E2E in add-on A8 passes; works offline for downloaded lessons.
```

## 2.7 My learning `/dashboard` (Phase 2, progress from Phase 4)

```markdown
# PAGE PROMPT 2.7: My learning

Copy UI from: src/routes/dashboard.tsx, dashboard.css, ui/checkbox, ui/progress. Visual reference: standalone/dashboard.html.
Keep: welcome heading, 3 KPI tiles (enrolled courses, lessons done, upcoming goals), All / In progress / Completed tabs, course cards with progress and "Continue learning" / "Review lessons", "Up next", goals list with checkboxes and "x of y goals complete", "No completed courses yet." empty state.
Change: signed-out users are redirected to /sign-in (no sample login page); remove "Switch sample learner"; goals are editable (add, rename, due date, delete; POST/PATCH/DELETE /goals); add streak + weekly XP card, upcoming live sessions, certificate status per completed course (ready / under review / declined), recommendations ("Because you finished …"), and org-assigned courses with the org name.
Data: GET /me/dashboard (enrollments with progress, next lesson, goals, streak, live sessions, recommendations).
States: new learner empty state with "Explore courses"; skeletons.
Done when: matches standalone/dashboard.html; tab state in the URL (?tab=active).
```

## 2.8 My certificates `/certificates` (Phase 5)

```markdown
# PAGE PROMPT 2.8: My certificates

Copy UI from: src/routes/certificates.tsx, learning.css (certificate cards). Visual reference: standalone/certificates.html.
Keep: one card per certificate with course, code and "View & verify".
Change: codes are real (CTP-YYYY-XXXX-XXXX) and belong to the holder (fixes bug 3); cards show issue date, hours, "Approved by <instructor>" for approval-mode courses, Download PDF (signed gateway URL), Add to LinkedIn, Copy link, and Open Badges JSON. A "Pending" section lists certificate requests under review or declined (with the instructor's note and "Ask again").
Data: GET /me/certificates, GET /me/certificate-requests.
States: empty ("Finish a course to earn your first certificate"); revoked certificates show "Revoked" with reason.
Done when: matches standalone/certificates.html; every listed code verifies on /verify/$code.
```

## 2.9 Verify `/verify`, `/verify/$code` (Phase 5)

```markdown
# PAGE PROMPT 2.9: Verify

Copy UI from: src/routes/verify.tsx, src/routes/verify_.$id.tsx, learning.css (certificate sheet, print CSS). Visual reference: standalone/verify.html, verify-result.html, verify-not-found.html.
Keep: lookup form, certificate sheet with Print / save PDF and Copy verification link, "Certificate not found." state, print CSS hiding page chrome.
Change: public, no sign-in. Statuses VALID (holder legal name, course, hours, issue date, primary instructor, "Approved by" when approval mode, QR code, signature check "Cryptographically verified"), REVOKED (reason, date), NOT FOUND. Code input normalises case and dashes. Rate-limited 60/min per IP with a friendly message.
Data: GET /certificates/$code/verify (cached 24 h, purged on revoke).
Done when: matches the three standalone files; tampered payload shows "Signature invalid".
```

## 2.10 Community `/community` (Phase 7)

```markdown
# PAGE PROMPT 2.10: Community

Copy UI from: src/routes/community.tsx, learning.css (community). Visual reference: standalone/community.html.
Keep: topic chips, search, thread list with "N replies · Reply", inline reply form, "Start a conversation" form (topic, title <= 140, body), "No conversations match your search." state.
Change: real posting for signed-in users (signed-out see "Sign in to join the conversation"); inline validation messages (empty submit shows errors; fixes bug 8); correct plurals ("1 reply"); upvotes; accepted / instructor answer badge; @mentions; report -> moderation; course- and lesson-scoped threads (filter by course); thread page /community/$threadId with SSE for new replies; rate limit 5 posts/min.
Data: GET /threads?topic&q&courseId&cursor, POST /threads, GET /threads/$id, POST /threads/$id/replies, POST /votes, POST /reports.
Done when: matches standalone/community.html; moderation E2E (3 reports hide a post) passes.
```

## 2.11 Instructors `/instructors`, `/instructors/$slug` (Phase 1)

```markdown
# PAGE PROMPT 2.11: Instructors

Copy UI from: src/routes/instructors.tsx, src/routes/instructors_.$slug.tsx, learning.css + dashboard.css (instructor cards, profile). Visual reference: standalone/instructors.html, instructor-profile.html.
Keep: directory cards with tags; profile with bio, tags and their courses (CourseCard).
Change: data from InstructorProfile (only ACTIVE instructors); slugs from the profile (not derived from names); add rating, learner count, course count, social links; pastel initials avatar when no photo.
Data: GET /instructors, GET /instructors/$slug.
Done when: matches both standalone files.
```

## 2.12 Instructor studio and course builder `/teach` (Phase 6) — UPDATED BUILDER

```markdown
# PAGE PROMPT 2.12: Instructor studio + course builder (use the APPROVED builder design)

Copy UI from:

- Page frame, welcome heading, "how to add a course" steps, tabs and drafts list: src/routes/teach.tsx, learning.css + dashboard.css (studio styles). Visual reference: standalone/teach.html.
- THE BUILDER ITSELF: Part 3 "Course builder reference code" (course-builder.css + course-builder.js) and Build spec section 4.1 + add-on Part A (A6, A10). This REPLACES the prototype's src/components/course-builder.tsx layout (inline rows full of inputs + unlock-rule dialog). Do not port that layout.
- Domain logic to reuse and move to the API: src/lib/course-builder.ts (createEmptyCourse, createModule, createLesson, createQuiz, moveItem, duplicateModule, duplicateLesson, earlierQuizLessons, unlockRuleError, unlockRuleChips, formatModuleLessonCount) and src/lib/course-access.ts (getLessonAccess, quiz score keys), with their tests.
- Approvals: src/components/approval-requests.tsx (approve / reject with note) as the starting point for the Approvals tab, extended for certificate requests.

Studio home (/teach): "My courses" table (title, status chip DRAFT / IN_REVIEW / CHANGES_REQUESTED / PUBLISHED / ARCHIVED / DEACTIVATED, learners, rating, last edited, Edit), "New course" button, Approvals badge, link to Earnings. Remove the sample instructor picker and "Switch sample instructor".

Builder (/teach/courses/$id) — build exactly like the reference:

- Tabs: Build | Approvals (N pending) | Preview as learner.
- Course settings card (collapsible, mini title "COURSE SETTINGS"): title, category, format, price KSh (0 = free), and the instructor's CERTIFICATE choice: "Issue automatically when a learner completes the course" (default) | "I review and approve each certificate" | "No certificate", plus optional "Minimum average quiz score for a certificate (%)". The footer summary shows the choice. Changing it on a published course shows a confirm (current learners keep their version's setting); switching from approval to automatic with pending requests asks "Issue the N pending certificates now" or "Keep reviewing them".
- Module cards: mini title "MODULE 2 · 2 LESSONS · 20 MIN", inline title, summary, lock chips, drag handle, "Edit", "⋯" menu (Unlock rule…, Move up, Move down, Duplicate, Remove module).
- Lesson rows (compact): mini title "LESSON 2.1 · VIDEO · 12 MIN · FREE PREVIEW", type icon, title, lock chips, "Needs attention (N)" marker, "Add details" hint when empty, drag handle, Edit, "⋯" menu. Clicking the row opens the side sheet. Lessons can be dragged or moved across modules.
- "+ Add lesson" inline quick-add (labelled Lesson title + Type, Enter adds and keeps focus, Done closes).
- Side sheet (right panel ~480px desktop, full-screen mobile): eyebrow "LESSON 2.1 · VIDEO", heading "Edit details"; sections Basics (title, type, duration, required, free preview), Content (per type, with the shared upload component), Quiz settings (quiz lessons: pass mark, attempts, time limit, show answers), Resources (uploads), Completion rule, Unlock rule (previous step / pass an EARLIER quiz + min score / instructor approval / note to learners, with inline problems). Footer: Previous, Next (save and move), Cancel, Save. Unsaved-changes bar ("Discard" / "Keep editing"), Esc closes, focus trap, focus returns to the row.
- QUIZ QUESTIONS STAY INLINE under the quiz row exactly as in the reference ("Questions (N)" toggle, question text, options with a radio for the correct answer, add/remove option, add/remove question; add-on A6 adds MULTI checkboxes, TRUE_FALSE and SHORT_TEXT accepted answers, points and explanation in the same inline card). Do not move questions into the sheet.
- Sticky footer: "3 modules · 6 lessons · 54 min · 3 unlock rules · Certificate: your approval", "N items need attention", "+ Add module", "Save draft course". Save lists every problem as links that open the right sheet; autosave every 10 s; "Submit for review" when there are no problems.
- Approvals tab: Unlock requests and Certificate requests with counts, note field, Approve / Reject, Approve all N, Undo; certificate cards show the snapshot (completion date, quiz best scores, submissions, field notes).
- Preview as learner: sidebar outline with locks and the main panel showing lock reasons, note to learners, Request approval, answerable quizzes, and the finishing outcome for the chosen certificate setting; "Reset preview progress"; never stored as learner data.
  Data: GET/POST /studio/courses, GET /studio/courses/$id, PUT /studio/courses/$id/curriculum, PATCH /studio/courses/$id/lessons/$lessonId, PATCH /studio/courses/$id/modules/$moduleId, PATCH /studio/courses/$id/settings, POST /studio/courses/$id/submit, GET /studio/approvals, POST /studio/approvals/{unlock|certificate}/$id/{approve|reject}, POST .../approve-bulk, GET /studio/courses/$id/preview-outline, POST /uploads (+ complete).
  States: optimistic edits with rollback; 409 conflict banner ("This course was changed in another tab · Reload"); offline (edits queued); read-only when IN_REVIEW or DEACTIVATED.
  Done when: visual test against the reference builder (desktop 1280, mobile 390) passes; add-on A8 builder E2E passes; every icon button has an aria-label; keyboard-only flow (quick-add 3 lessons, open sheet, Next, Esc) works.
```

## 2.13 Instructor earnings `/teach/earnings` (new, Phase 6)

```markdown
# PAGE PROMPT 2.13: Instructor earnings

No prototype page. Build with the studio frame (FeatureNav + FeatureHeading "Your _earnings._"), dashboard.css KPI tiles, design tokens and the dataviz rules in the Build spec. Spec: add-on Part C, C6 (instructor).

- KPI tiles: this period's net sales, platform commission (with the rate, e.g. "30%"), your earnings, on hold (with "available on" date), next payout date and estimated amount, total paid to date.
- Earnings chart (day / week / month toggle) with a table alternative; per-course table; statements (PDF/CSV); payouts with status and M-Pesa reference; "Your terms" card (commission %, frequency, masked payout method, upcoming change notice); change payout method (TOTP + SMS).
  Data: GET /me/earnings/summary, /me/earnings/courses, /me/statements, /me/payouts, /me/instructor/agreement, PATCH /me/payout-method.
  Done when: figures equal the admin finance dashboard for the same period (C9).
```

## 2.14 Admin `/admin` (Phase 6, finance in Phase 6, storage in Phase 6/9)

```markdown
# PAGE PROMPT 2.14: Admin console

Copy UI from: src/routes/admin.tsx (overview tiles + admin table) and learning.css (admin table). No standalone file; follow the source and the shared styles.
Sections (left nav under FeatureNav, each a route): Overview (live KPIs), Course review queue (approve / request changes with notes; preview course), Courses (deactivate / reactivate with reason and impact count), Users & roles, Instructors (enrol: invite or promote, commission %, payout frequency daily / weekly / monthly, terms history, suspend), Finance (sales vs commission chart, statements to approve, payouts with retry, CSV export, finance settings), Orders & refunds, Coupons, Moderation queue, Certificates (revoke with reason), Site content (home stats override, featured courses, partners, testimonial, articles), Storage (usage per volume server, replication health, last backup, rejected uploads, access anomalies), Audit log, Queues (Bull Board link).
Remove the prototype's sample data and the "Sign out" sample flow; admin requires ADMIN role + TOTP.
Data: /admin/** endpoints in the Build spec and add-on Parts B and C.
Done when: every admin action is audit-logged; finance E2E in add-on C8 passes.
```

## 2.15 Account `/account` (new, Phase 2)

```markdown
# PAGE PROMPT 2.15: Account

No prototype page. Use FeatureHeading + cards in dashboard.css style. Sections: Profile (name, photo upload, bio), Legal name for certificates (with note that it appears on certificates), Phone and email (verify), Password and 2FA (TOTP), Connected logins (Google), Language (English, Kiswahili, French), Notifications (email / SMS / WhatsApp per type, quiet hours), Data saver, Active sessions (sign out others), Subscription and access (plan, renews on, renew with M-Pesa), My submissions and certificates downloads, Download my data, Delete account (Kenya DPA flow with confirmation).
Data: GET/PATCH /me, /me/sessions, /me/notification-prefs, /me/export, DELETE /me.
```

## 2.16 Organisations `/org` (new, Phase 8)

```markdown
# PAGE PROMPT 2.16: Organisation admin

No prototype page. Same frame and tokens. Org admins: buy seats (M-Pesa / card), invite members by phone or email (CSV upload), assign courses, seat expiry dates, members' progress table with filters, export CSV, sponsor codes.
Data: /org/** endpoints in the Build spec.
```

## 2.17 Field notes `/articles`, `/articles/$slug` (new, Phase 8)

```markdown
# PAGE PROMPT 2.17: Field notes

Reuse the homepage "field notes" card style for the list (category, read minutes, cover image) and an editorial article layout (max-width 720px, Plus Jakarta Sans headings, DM Sans body, Georgia pull quotes) for the article page. MDX body stored in Postgres, managed in /admin. Add Article JSON-LD and OG images.
Data: GET /articles, GET /articles/$slug.
```

## 2.18 404 and error pages (Phase 1)

```markdown
# PAGE PROMPT 2.18: 404 and error

Copy UI from: src/routes/__root.tsx (NotFoundComponent, ErrorComponent). Visual reference: standalone/404.html.
Keep the copy ("Page not found", "This page didn't load", Try again / Go home). Restyle with the brand header and footer around them, a FeatureHeading-style headline with a Georgia accent word, and links to Explore courses and My learning. Replace Lovable error reporting with Sentry.
```
