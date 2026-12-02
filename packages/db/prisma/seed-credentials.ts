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
