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
