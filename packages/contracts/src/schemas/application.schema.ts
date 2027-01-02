import { z } from "zod";

import { PayoutFrequencySchema } from "./admin.schema.js";

export const ApplicantTypeSchema = z.enum(["INDIVIDUAL_INSTRUCTOR", "PARTNER_ORGANISATION"]);
export type ApplicantType = z.infer<typeof ApplicantTypeSchema>;

export const PartnershipApplicationStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);
export type PartnershipApplicationStatus = z.infer<typeof PartnershipApplicationStatusSchema>;

export const ApplicationTimeCommitmentSchema = z.enum([
  "UNDER_5H",
  "FIVE_TO_10H",
  "TEN_TO_20H",
  "OVER_20H",
]);
export type ApplicationTimeCommitment = z.infer<typeof ApplicationTimeCommitmentSchema>;

export const SubmitPartnershipApplicationRequestSchema = z
  .object({
    applicantType: ApplicantTypeSchema,
    fullName: z.string().min(1),
    email: z.email().optional(),
    phone: z.string().optional(),
    location: z.string().min(1),
    linkedinOrWebsite: z.string().optional(),
    background: z.string().min(1),
    organisationName: z.string().optional(),
    expertiseAreas: z.string().min(1),
    experienceExamples: z.string().min(1),
    timeCommitment: ApplicationTimeCommitmentSchema,
    motivation: z.string().min(1),
    additionalInfo: z.string().optional(),
  })
  .refine((data) => Boolean(data.email) || Boolean(data.phone), {
    error: "Provide an email or a phone number",
    path: ["phone"],
  })
  .refine(
    (data) =>
      data.applicantType !== "PARTNER_ORGANISATION" || Boolean(data.organisationName?.trim()),
    {
      error: "Organisation name is required for a partner organisation application",
      path: ["organisationName"],
    },
  );
export type SubmitPartnershipApplicationRequest = z.infer<
  typeof SubmitPartnershipApplicationRequestSchema
>;

export const PartnershipApplicationSchema = z.object({
  id: z.string(),
  applicantType: ApplicantTypeSchema,
  fullName: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  location: z.string(),
  linkedinOrWebsite: z.string().nullable(),
  background: z.string(),
  organisationName: z.string().nullable(),
  expertiseAreas: z.string(),
  experienceExamples: z.string(),
  timeCommitment: ApplicationTimeCommitmentSchema,
  motivation: z.string(),
  additionalInfo: z.string().nullable(),
  status: PartnershipApplicationStatusSchema,
  decisionNote: z.string().nullable(),
  createdAt: z.iso.datetime(),
});
export type PartnershipApplication = z.infer<typeof PartnershipApplicationSchema>;

export const AdminPartnershipApplicationListQuerySchema = z.object({
  status: PartnershipApplicationStatusSchema.default("PENDING"),
  search: z.string().optional(),
});
export type AdminPartnershipApplicationListQuery = z.infer<
  typeof AdminPartnershipApplicationListQuerySchema
>;

export const RejectPartnershipApplicationRequestSchema = z.object({
  note: z.string().min(1),
});
export type RejectPartnershipApplicationRequest = z.infer<
  typeof RejectPartnershipApplicationRequestSchema
>;

/// Approving registers the applicant exactly like an admin-sent instructor
/// invite (reusing InstructorInviteService) — commissionBps/frequency are
/// set here rather than on the public form, since they're an internal
/// commercial term, not something an applicant proposes. partnerId selects
/// an existing partner; newPartnerName creates one from the application's
/// organisationName instead. Exactly one of the two applies, and only for
/// a PARTNER_ORGANISATION application — enforced in the service, not here,
/// since which is valid depends on the stored application row.
export const ApprovePartnershipApplicationRequestSchema = z.object({
  commissionBps: z.number().int().min(0).max(10000),
  frequency: PayoutFrequencySchema,
  partnerId: z.string().optional(),
  createNewPartner: z.boolean().default(false),
});
export type ApprovePartnershipApplicationRequest = z.infer<
  typeof ApprovePartnershipApplicationRequestSchema
>;
