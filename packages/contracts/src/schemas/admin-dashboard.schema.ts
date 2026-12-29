import { z } from "zod";

import { PayoutFrequencySchema } from "./admin.schema.js";

export const AdminDashboardStatsSchema = z.object({
  learnerCount: z.number().int(),
  learnersEnrolledCount: z.number().int(),
  learnersNotEnrolledCount: z.number().int(),
  activePartnerCount: z.number().int(),
  instructorCount: z.number().int(),
  partnerInstructorCount: z.number().int(),
  individualInstructorCount: z.number().int(),
  inHouseInstructorCount: z.number().int(),
  courseCount: z.number().int(),
  freeCourseCount: z.number().int(),
  paidCourseCount: z.number().int(),
  enrollmentCount: z.number().int(),
  paidEnrollmentCount: z.number().int(),
  freeEnrollmentCount: z.number().int(),
  completionRatePct: z.number().int(),
  completedEnrollmentCount: z.number().int(),
  estimatedRevenueKsh: z.number().int(),
  estimatedPayoutsDueKsh: z.number().int(),
  payoutEligibleInstructorCount: z.number().int(),
  weeklyActiveLearnerCount: z.number().int(),
});

export type AdminDashboardStats = z.infer<typeof AdminDashboardStatsSchema>;

export const AdminDashboardFunnelSchema = z.object({
  enrolled: z.number().int(),
  started: z.number().int(),
  halfway: z.number().int(),
  completed: z.number().int(),
  certificate: z.number().int(),
});

export type AdminDashboardFunnel = z.infer<typeof AdminDashboardFunnelSchema>;

export const AdminDashboardPartnerRowSchema = z.object({
  partnerId: z.string(),
  partnerName: z.string(),
  instructorName: z.string(),
  courseCount: z.number().int(),
  enrollmentCount: z.number().int(),
  /// Gross revenue this partner's instructor generated.
  estimatedRevenueKsh: z.number().int(),
  /// Gross minus what's paid out to this instructor — the platform's own
  /// retained share from this partner's courses.
  estimatedNetKsh: z.number().int(),
});

export type AdminDashboardPartnerRow = z.infer<typeof AdminDashboardPartnerRowSchema>;

export const AdminDashboardInstructorRowSchema = z.object({
  userId: z.string(),
  name: z.string(),
  affiliationLabel: z.string(),
  commissionBps: z.number().int().nullable(),
  frequency: PayoutFrequencySchema.nullable(),
  courseCount: z.number().int(),
  enrollmentCount: z.number().int(),
  /// Gross revenue their courses generated (list price × enrollments) —
  /// not what they're paid, see estimatedPayoutKsh for their actual share.
  estimatedEarnedKsh: z.number().int(),
  /// Their commission share of estimatedEarnedKsh, under the current
  /// agreement — null when there's no active agreement to compute from.
  estimatedPayoutKsh: z.number().int().nullable(),
  /// estimatedEarnedKsh minus estimatedPayoutKsh — the platform's own
  /// retained share from this instructor's courses.
  estimatedNetKsh: z.number().int(),
});

export type AdminDashboardInstructorRow = z.infer<typeof AdminDashboardInstructorRowSchema>;

export const AdminDashboardCourseRowSchema = z.object({
  courseId: z.string(),
  courseSlug: z.string(),
  title: z.string(),
  instructorName: z.string(),
  enrollmentCount: z.number().int(),
  progressLabel: z.string(),
  estimatedRevenueKsh: z.number().int(),
});

export type AdminDashboardCourseRow = z.infer<typeof AdminDashboardCourseRowSchema>;

/// Trailing/rolling windows, not disjoint buckets — "1 year" includes
/// everything "1 month" does, same as how these periods read colloquially.
export const AdminDashboardIncomeWindowSchema = z.object({
  label: z.enum(["Today", "This week", "This month", "3 months", "6 months", "1 year"]),
  grossKsh: z.number().int(),
  netKsh: z.number().int(),
});

export type AdminDashboardIncomeWindow = z.infer<typeof AdminDashboardIncomeWindowSchema>;

export const AdminDashboardResponseSchema = z.object({
  stats: AdminDashboardStatsSchema,
  funnel: AdminDashboardFunnelSchema,
  incomeWindows: z.array(AdminDashboardIncomeWindowSchema),
  partnerRows: z.array(AdminDashboardPartnerRowSchema),
  instructorRows: z.array(AdminDashboardInstructorRowSchema),
  courseRows: z.array(AdminDashboardCourseRowSchema),
  /// Revenue/payouts are list-price × enrollment count, same caveat as the
  /// finance dashboard — no payment processor is connected yet.
  isEstimate: z.literal(true),
  generatedAt: z.iso.datetime(),
});

export type AdminDashboardResponse = z.infer<typeof AdminDashboardResponseSchema>;
