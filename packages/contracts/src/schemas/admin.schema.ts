import { z } from "zod";

import { CourseStatusSchema } from "./course.schema.js";

export const InstructorAffiliationTypeSchema = z.enum(["INDIVIDUAL", "PARTNER", "CENTAFRIQUE"]);
export type InstructorAffiliationType = z.infer<typeof InstructorAffiliationTypeSchema>;

export const PayoutFrequencySchema = z.enum(["DAILY", "WEEKLY", "MONTHLY"]);
export type PayoutFrequency = z.infer<typeof PayoutFrequencySchema>;

/// Mirrors the three templates at https://coursecraft-workshop.lovable.app/certificates —
/// assignment only, no PDF rendering exists yet.
export const CertificateTemplateSchema = z.enum([
  "CENTAFRIQUE_OWNED",
  "CENTAFRIQUE_PARTNER",
  "PARTNER_ONLY",
]);
export type CertificateTemplate = z.infer<typeof CertificateTemplateSchema>;

export const InstructorStatusSchema = z.enum([
  "INVITED",
  "PENDING_VERIFICATION",
  "ACTIVE",
  "SUSPENDED",
  "OFFBOARDED",
]);
export type InstructorStatus = z.infer<typeof InstructorStatusSchema>;

export const PartnerSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  logoUrl: z.string().nullable(),
  brandColor: z.string().nullable(),
  signatoryName: z.string().nullable(),
  signatoryTitle: z.string().nullable(),
  sealUrl: z.string().nullable(),
  /// WhatsApp number notified when an instructor joins/leaves this partner's
  /// roster — distinct from any individual instructor's own phone.
  contactPhone: z.string().nullable(),
  isActive: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
export type Partner = z.infer<typeof PartnerSchema>;

export const PartnerListQuerySchema = z.object({
  // z.coerce.boolean() treats ANY non-empty string — including the literal
  // "false" a query param serializes to — as true. Parse the two real
  // query-string values explicitly instead.
  isActive: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  search: z.string().optional(),
});
export type PartnerListQuery = z.infer<typeof PartnerListQuerySchema>;

export const PartnerInputSchema = z.object({
  name: z.string().min(1),
  logoUrl: z.url().nullable().optional(),
  brandColor: z.string().nullable().optional(),
  signatoryName: z.string().nullable().optional(),
  signatoryTitle: z.string().nullable().optional(),
  sealUrl: z.url().nullable().optional(),
  contactPhone: z.string().min(7).max(20).nullable().optional(),
});
export type PartnerInput = z.infer<typeof PartnerInputSchema>;

export const PartnerStatusInputSchema = z.object({
  isActive: z.boolean(),
});
export type PartnerStatusInput = z.infer<typeof PartnerStatusInputSchema>;

const affiliationFieldsRefinement = (data: {
  affiliationType: InstructorAffiliationType;
  partnerId?: string | null;
}) => (data.affiliationType === "PARTNER") === Boolean(data.partnerId);

export const AdminInstructorListQuerySchema = z.object({
  status: InstructorStatusSchema.optional(),
  affiliationType: InstructorAffiliationTypeSchema.optional(),
  partnerId: z.string().optional(),
  search: z.string().optional(),
});
export type AdminInstructorListQuery = z.infer<typeof AdminInstructorListQuerySchema>;

export const InviteInstructorRequestSchema = z
  .object({
    email: z.email().optional(),
    phone: z.string().optional(),
    name: z.string().min(1),
    commissionBps: z.number().int().min(0).max(10000),
    frequency: PayoutFrequencySchema,
    affiliationType: InstructorAffiliationTypeSchema.default("INDIVIDUAL"),
    partnerId: z.string().optional(),
    message: z.string().optional(),
  })
  .refine((data) => Boolean(data.email) || Boolean(data.phone), {
    error: "Provide an email or a phone number",
    path: ["email"],
  })
  .refine(affiliationFieldsRefinement, {
    error: "partnerId is required when affiliationType is PARTNER, and must be absent otherwise",
    path: ["partnerId"],
  });
export type InviteInstructorRequest = z.infer<typeof InviteInstructorRequestSchema>;

export const PromoteInstructorRequestSchema = z
  .object({
    userId: z.string(),
    commissionBps: z.number().int().min(0).max(10000),
    frequency: PayoutFrequencySchema,
    affiliationType: InstructorAffiliationTypeSchema.default("INDIVIDUAL"),
    partnerId: z.string().optional(),
    note: z.string().optional(),
  })
  .refine(affiliationFieldsRefinement, {
    error: "partnerId is required when affiliationType is PARTNER, and must be absent otherwise",
    path: ["partnerId"],
  });
export type PromoteInstructorRequest = z.infer<typeof PromoteInstructorRequestSchema>;

export const UpdateInstructorAffiliationRequestSchema = z
  .object({
    affiliationType: InstructorAffiliationTypeSchema,
    partnerId: z.string().optional(),
  })
  .refine(affiliationFieldsRefinement, {
    error: "partnerId is required when affiliationType is PARTNER, and must be absent otherwise",
    path: ["partnerId"],
  });
export type UpdateInstructorAffiliationRequest = z.infer<
  typeof UpdateInstructorAffiliationRequestSchema
>;

export const UpdateInstructorStatusRequestSchema = z.object({
  action: z.enum(["suspend", "reactivate", "offboard"]),
});
export type UpdateInstructorStatusRequest = z.infer<typeof UpdateInstructorStatusRequestSchema>;

export const CreateAgreementRequestSchema = z.object({
  commissionBps: z.number().int().min(0).max(10000),
  frequency: PayoutFrequencySchema,
  effectiveFrom: z.iso.datetime(),
  note: z.string().optional(),
});
export type CreateAgreementRequest = z.infer<typeof CreateAgreementRequestSchema>;

export const InstructorAgreementSchema = z.object({
  id: z.string(),
  instructorId: z.string(),
  commissionBps: z.number().int(),
  payoutFrequency: PayoutFrequencySchema,
  effectiveFrom: z.iso.datetime(),
  effectiveTo: z.iso.datetime().nullable(),
  note: z.string().nullable(),
  createdAt: z.iso.datetime(),
});
export type InstructorAgreement = z.infer<typeof InstructorAgreementSchema>;

/// `commissionBps` is still returned at face value (10000 for a Centafrique
/// instructor) — the web UI is what renders "In-house (no revenue-share
/// payout)" instead of "100%", not the API.
export const AdminInstructorSummarySchema = z.object({
  userId: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  status: InstructorStatusSchema,
  affiliationType: InstructorAffiliationTypeSchema,
  partnerName: z.string().nullable(),
  commissionBps: z.number().int(),
  frequency: PayoutFrequencySchema,
  courseCount: z.number().int(),
});
export type AdminInstructorSummary = z.infer<typeof AdminInstructorSummarySchema>;

export const AdminInstructorCourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  certificateTemplate: CertificateTemplateSchema,
  certificateTemplateOverride: CertificateTemplateSchema.nullable(),
});
export type AdminInstructorCourse = z.infer<typeof AdminInstructorCourseSchema>;

export const AdminInstructorDetailSchema = AdminInstructorSummarySchema.extend({
  partnerId: z.string().nullable(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  currentAgreement: InstructorAgreementSchema.nullable(),
  agreementHistory: z.array(InstructorAgreementSchema),
  courses: z.array(AdminInstructorCourseSchema),
});
export type AdminInstructorDetail = z.infer<typeof AdminInstructorDetailSchema>;

// Shared by both instructors and learners' "edit details" admin actions.
export const UpdateUserDetailsRequestSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
  // undefined = leave untouched, null = clear, string = set.
  phone: z.string().min(7).max(20).nullable().optional(),
  avatarUrl: z.string().optional(),
});
export type UpdateUserDetailsRequest = z.infer<typeof UpdateUserDetailsRequestSchema>;

export const InvitePreviewSchema = z.object({
  name: z.string(),
  commissionBps: z.number().int(),
  frequency: PayoutFrequencySchema,
  affiliationType: InstructorAffiliationTypeSchema,
  partnerName: z.string().nullable(),
  message: z.string().nullable(),
  invitedByName: z.string(),
  expiresAt: z.iso.datetime(),
  existingAccountEmail: z.string().nullable(),
});
export type InvitePreview = z.infer<typeof InvitePreviewSchema>;

export const AcceptInviteRequestSchema = z.object({
  password: z.string().min(8).optional(),
});
export type AcceptInviteRequest = z.infer<typeof AcceptInviteRequestSchema>;

export const MyInstructorAgreementResponseSchema = z.object({
  current: InstructorAgreementSchema.nullable(),
  upcoming: InstructorAgreementSchema.nullable(),
});
export type MyInstructorAgreementResponse = z.infer<typeof MyInstructorAgreementResponseSchema>;

// ---------------------------------------------------------------------------
// Admin oversight — learners and courses (view + suspend/reactivate,
// publish/unpublish). Not a content editor — course content stays owned by
// the instructor studio; this is moderation, not authoring.
// ---------------------------------------------------------------------------

export const AdminLearnerStatusFilterSchema = z.enum(["active", "suspended"]);
export type AdminLearnerStatusFilter = z.infer<typeof AdminLearnerStatusFilterSchema>;

export const AdminLearnerSortSchema = z.enum(["newest", "oldest", "most_courses"]);
export type AdminLearnerSort = z.infer<typeof AdminLearnerSortSchema>;

export const AdminLearnerListQuerySchema = z.object({
  search: z.string().optional(),
  status: AdminLearnerStatusFilterSchema.optional(),
  sort: AdminLearnerSortSchema.optional(),
});
export type AdminLearnerListQuery = z.infer<typeof AdminLearnerListQuerySchema>;

export const AdminLearnerSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  country: z.string().nullable(),
  enrollmentCount: z.number().int(),
  suspended: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type AdminLearnerSummary = z.infer<typeof AdminLearnerSummarySchema>;

export const AdminLearnerEnrollmentSchema = z.object({
  courseId: z.string(),
  courseSlug: z.string(),
  courseTitle: z.string(),
  enrolledAt: z.iso.datetime(),
  /// The course's list price at lookup time — not a confirmed real payment,
  /// same caveat as the admin finance dashboard (no payment gateway wired
  /// yet). Shown as "amount paid" in the UI for now since that's the only
  /// honest estimate available.
  priceKsh: z.number().int(),
});
export type AdminLearnerEnrollment = z.infer<typeof AdminLearnerEnrollmentSchema>;

export const AdminLearnerDetailSchema = AdminLearnerSummarySchema.extend({
  enrollments: z.array(AdminLearnerEnrollmentSchema),
});
export type AdminLearnerDetail = z.infer<typeof AdminLearnerDetailSchema>;

export const UpdateLearnerStatusRequestSchema = z.object({
  action: z.enum(["suspend", "reactivate"]),
});
export type UpdateLearnerStatusRequest = z.infer<typeof UpdateLearnerStatusRequestSchema>;

export const AdminCoursePriceFilterSchema = z.enum(["expensive", "free"]);
export type AdminCoursePriceFilter = z.infer<typeof AdminCoursePriceFilterSchema>;

export const AdminCourseListQuerySchema = z.object({
  search: z.string().optional(),
  status: CourseStatusSchema.optional(),
  priceFilter: AdminCoursePriceFilterSchema.optional(),
});
export type AdminCourseListQuery = z.infer<typeof AdminCourseListQuerySchema>;

export const AdminCourseSummarySchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  status: CourseStatusSchema,
  isFeatured: z.boolean(),
  instructorName: z.string(),
  instructorUserId: z.string(),
  enrollmentCount: z.number().int(),
  priceMinor: z.number().int(),
  isFree: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type AdminCourseSummary = z.infer<typeof AdminCourseSummarySchema>;

export const UpdateCourseStatusRequestSchema = z.object({
  status: CourseStatusSchema,
});
export type UpdateCourseStatusRequest = z.infer<typeof UpdateCourseStatusRequestSchema>;

export const UpdateCourseFeaturedRequestSchema = z.object({
  isFeatured: z.boolean(),
});
export type UpdateCourseFeaturedRequest = z.infer<typeof UpdateCourseFeaturedRequestSchema>;

// ---------------------------------------------------------------------------
// Finances — estimated from course list price x enrollment count, since no
// real Order/Payment model exists yet. Always flagged isEstimate: true so
// nothing downstream mistakes this for reconciled transaction data.
// ---------------------------------------------------------------------------

export const AdminDisbursementSchema = z.object({
  instructorUserId: z.string(),
  instructorName: z.string(),
  amountMinor: z.number().int(),
});
export type AdminDisbursement = z.infer<typeof AdminDisbursementSchema>;

export const AdminTopCourseSchema = z.object({
  courseId: z.string(),
  title: z.string(),
  revenueMinor: z.number().int(),
  enrollmentCount: z.number().int(),
});
export type AdminTopCourse = z.infer<typeof AdminTopCourseSchema>;

export const AdminTopLearnerSchema = z.object({
  userId: z.string(),
  name: z.string(),
  enrollmentCount: z.number().int(),
  totalSpentMinor: z.number().int(),
});
export type AdminTopLearner = z.infer<typeof AdminTopLearnerSchema>;

export const AdminFinanceSummarySchema = z.object({
  currency: z.string(),
  grossIncomeMinor: z.number().int(),
  netIncomeMinor: z.number().int(),
  disbursements: z.array(AdminDisbursementSchema),
  topCourse: AdminTopCourseSchema.nullable(),
  topLearner: AdminTopLearnerSchema.nullable(),
  isEstimate: z.literal(true),
});
export type AdminFinanceSummary = z.infer<typeof AdminFinanceSummarySchema>;
