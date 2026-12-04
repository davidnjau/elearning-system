/**
 * Dev-only seed login credentials — NEVER used in production (seed.ts only
 * runs against local/dev databases). These exist so the task's manual
 * walkthrough has real accounts to sign in with; they are not shown in any
 * UI — only here and in this file's own comments.
 *
 * Sign in at /sign-in with any of these emails + the shared dev password.
 */
export const SEED_PASSWORD = "centop-dev-2026";

export const SEED_INSTRUCTOR_LOGIN_SLUGS = ["amina-wekesa", "nia-okafor"] as const;

export const SEED_LEARNER_LOGIN_EMAIL = "john.mungai@example.com";

export const SEED_ADMIN_LOGIN_EMAIL = "admin@centop.example";

/// Raw token for the one seeded, unexpired InstructorInvite — lets the
/// accept-invite flow be exercised at /instructor/accept/$token without
/// going through the admin UI first. Only the sha256 hash of this is ever
/// written to the database (see seed.ts).
export const SEED_INSTRUCTOR_INVITE_TOKEN = "centop-dev-instructor-invite-2026";
