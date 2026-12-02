# User Stories — Learner, Instructor, Admin

Stories are grouped by role and ordered roughly by the enrollment/teaching journey.
Each story is tagged **(Built)** if the backing feature exists in this codebase today,
or **(Spec'd)** if it's described in the build spec / `docs/page-prompts.md` but not
yet implemented — useful for deciding what to seed data for right now versus later.

## Learner

1. **Sign up / sign in** — As a learner, I want to create an account with email +
   password (or sign in if I already have one), so I can enroll in courses and track
   progress. _(Built)_
2. **Browse & filter courses** — As a learner, I want to search/filter the catalogue
   by category, format, price, level, language, and duration, so I can find a course
   that fits. _(Built)_
3. **Preview before enrolling** — As a learner, I want to open a course's first lesson
   for free, so I can judge the teaching style before committing. _(Built — `isPreview`
   lesson)_
4. **Enroll in a free course** — As a learner, I want one click to enroll in a free
   course and land straight in the player, so there's no friction. _(Built)_
5. **Enroll in a paid course** — As a learner, I want a checkout summary showing the
   fee before confirming, so I know what I'm committing to (payment gateway not wired
   yet — confirms enrollment directly). _(Built, stubbed payment)_
6. **Learn & track progress** — As a learner, I want to complete lessons, take notes,
   and see my % progress and next lesson, so I know where I left off. _(Built)_
7. **Resume after sign-out** — As a learner, I want my progress saved to my account
   (not just my session), so it's there when I come back on any device. _(Built)_
8. **My learning dashboard** — As a learner, I want one page listing all my enrolled
   courses with progress and a "Continue" link. _(Built)_
9. **Earn a certificate** — As a learner, I want a certificate issued automatically or
   after instructor review (depending on the course's setting) once I finish, so I
   have proof of completion. _(Spec'd, Phase 5 — not built; needs `Certificate`/
   `CertificateRequest` seed data)_
10. **Share/verify my certificate** — As a learner, I want a public,
    cryptographically-verifiable certificate link I can share (LinkedIn, employer), so
    others can trust it's real. _(Spec'd, Phase 5)_
11. **Set learning goals** — As a learner, I want to set and check off personal goals
    tied to a course, so I stay motivated. _(Spec'd, Phase 2 dashboard extension)_
12. **Join community discussion** — As a learner, I want to ask questions tied to a
    lesson or course, so I can get help from instructors/peers. _(Spec'd, Phase 7)_

## Instructor

1. **Sign in to the studio** — As an instructor, I want my account flagged with the
   INSTRUCTOR role linked to my public profile, so `/teach` and my
   `/instructors/$slug` page both work. _(Built)_
2. **Create a course draft** — As an instructor, I want to set title, category,
   format, and price (KSh, 0 = free), so I can start building a course. _(Built)_
3. **Build the curriculum** — As an instructor, I want to add/reorder/remove modules
   and lessons (with type and duration), so the structure matches how I want to
   teach. _(Built)_
4. **Save and resume drafts** — As an instructor, I want my draft to persist across
   sessions so I can build a course over multiple sittings. _(Built)_
5. **Publish a course** — As an instructor, I want to publish once my curriculum is
   valid (every module has a titled lesson), so it appears in the catalogue and on
   my profile. _(Built)_
6. **Discard a draft** — As an instructor, I want to delete a draft I no longer want,
   with a confirm step so I don't lose work by accident. _(Built)_
7. **Choose a certificate policy** — As an instructor, I want to decide whether
   certificates are automatic, need my approval, or aren't offered at all for a
   course. _(Spec'd — `certificateMode` field exists in the schema, but the builder
   UI doesn't expose it yet)_
8. **Review certificate requests** — As an instructor, I want an approvals inbox to
   approve/decline learner certificate requests with a note, so I control who gets
   certified when my course is approval-mode. _(Spec'd, Phase 6)_
9. **Set unlock rules** — As an instructor, I want to gate a module/lesson behind
   "previous complete," "pass a quiz," or "my approval," so learners progress in the
   right order. _(Spec'd — `Gate` model not yet built; this task's scope intentionally
   skipped it)_
10. **See my earnings** — As an instructor, I want to see net sales, commission rate,
    my share, and payout schedule, so I understand how I'm paid. _(Spec'd, Phase 6 —
    needs `EarningEntry`/`Statement`/`Payout` seed data)_
11. **Get enrolled by the platform** — As an instructor, I want the admin to
    invite/promote me with an agreed commission % and payout frequency, so my
    relationship with the platform is clear. _(Spec'd — `InstructorAgreement` model)_

## Admin

1. **Review course submissions** — As an admin, I want a queue of courses awaiting
   review (`IN_REVIEW` status) so I can approve them or request changes with notes
   before they go live. _(Spec'd — `CourseStatus.IN_REVIEW`/`CHANGES_REQUESTED` enum
   values exist, no queue UI yet)_
2. **Deactivate/reactivate a course** — As an admin, I want to pull a published course
   with a reason (and see how many learners it affects), so I can act on policy
   violations or quality issues. _(Spec'd — `DEACTIVATED` status exists)_
3. **Manage users & roles** — As an admin, I want to see all users, grant/revoke the
   INSTRUCTOR or ADMIN role, and suspend accounts. _(Partially: `UserRole` model
   exists; no admin UI)_
4. **Enrol and manage instructors** — As an admin, I want to invite or promote an
   instructor, set their commission % and payout frequency, and see their terms
   history. _(Spec'd, Part C — `InstructorAgreement`)_
5. **Oversee finance** — As an admin, I want a sales-vs-commission dashboard,
   statements to approve, and payouts I can retry, so money flows correctly to
   instructors. _(Spec'd, Part C)_
6. **Handle orders & refunds** — As an admin, I want to view orders and issue
   refunds, so I can resolve payment disputes. _(Spec'd — no `Order`/`Payment`/
   `Refund` models built yet; this task used a minimal `Enrollment`-only model)_
7. **Moderate content** — As an admin, I want a moderation queue (flagged reviews,
   community posts, course content), so the platform stays safe and on-brand.
   _(Spec'd, Phase 6/7)_
8. **Revoke a certificate** — As an admin, I want to revoke a certificate with a
   reason, so a wrongly-issued credential can't be trusted anymore. _(Spec'd,
   Phase 5)_
9. **Manage site content** — As an admin, I want to control home-page stats
   overrides, featured courses, partner logos, and the testimonial, so I can control
   what the public sees (currently those sections are hidden rather than faked).
   _(Spec'd — this task deliberately left partners/testimonial empty rather than
   admin-editable)_
10. **Monitor storage** — As an admin, I want to see upload volume health,
    replication status, and rejected uploads, so I can catch infrastructure problems
    early. _(Spec'd, Part B — SeaweedFS not integrated with an admin view yet)_
11. **Audit everything** — As an admin, I want every admin action logged (who did
    what, when), so there's accountability. _(Spec'd — no `AuditLog` model yet)_

## Seeded dev credentials

All seeded accounts share the same dev password. Sign in at `/sign-in`. These are
dev-only (seed.ts never runs in production) and are not shown anywhere in the UI —
only here and in `packages/db/prisma/seed-credentials.ts`.

| Role                      | Email                         | Password          |
| ------------------------- | ----------------------------- | ----------------- |
| Instructor (Amina Wekesa) | `amina-wekesa@centop.example` | `centop-dev-2026` |
| Instructor (Nia Okafor)   | `nia-okafor@centop.example`   | `centop-dev-2026` |
| Learner (John Mungai)     | `john.mungai@example.com`     | `centop-dev-2026` |

No `ADMIN` account is seeded yet — there's no `ADMIN` role usage or admin UI built
in this task's scope.
