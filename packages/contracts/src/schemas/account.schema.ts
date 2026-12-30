import { z } from "zod";

/// The signed-in user's own learning summary, shown on the My Profile page
/// — mirrors the finance/admin-dashboard caveat: amountSpentKsh is list
/// price × paid enrollments, since no payment processor is connected yet.
export const AccountSummarySchema = z.object({
  coursesStarted: z.number().int(),
  coursesCompleted: z.number().int(),
  paidCoursesCount: z.number().int(),
  freeCoursesCount: z.number().int(),
  amountSpentKsh: z.number().int(),
  isEstimate: z.literal(true),
});

export type AccountSummary = z.infer<typeof AccountSummarySchema>;

/// An instructor's own courses/enrollments/earnings — shown instead of
/// AccountSummary when the My Profile page's "instructor" role chip is
/// active (an instructor isn't "learning", so their summary is teaching-
/// shaped). Same estimate caveat: list price × enrolments, no payment
/// processor connected yet.
export const InstructorAccountSummarySchema = z.object({
  courseCount: z.number().int(),
  enrollmentCount: z.number().int(),
  affiliationLabel: z.string(),
  partnerName: z.string().nullable(),
  grossKsh: z.number().int(),
  netKsh: z.number().int(),
  isEstimate: z.literal(true),
});

export type InstructorAccountSummary = z.infer<typeof InstructorAccountSummarySchema>;
