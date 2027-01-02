import { z } from "zod";

export const CohortPostingPolicySchema = z.enum(["ADMIN_ONLY", "EVERYONE"]);
export type CohortPostingPolicy = z.infer<typeof CohortPostingPolicySchema>;

export const CohortMemberRoleSchema = z.enum(["ADMIN", "MEMBER"]);
export type CohortMemberRole = z.infer<typeof CohortMemberRoleSchema>;

export const CreateCohortRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  postingPolicy: CohortPostingPolicySchema.default("EVERYONE"),
  expiresAt: z.iso.datetime(),
});
export type CreateCohortRequest = z.infer<typeof CreateCohortRequestSchema>;

export const UpdateCohortRequestSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  postingPolicy: CohortPostingPolicySchema.optional(),
  expiresAt: z.iso.datetime().optional(),
});
export type UpdateCohortRequest = z.infer<typeof UpdateCohortRequestSchema>;

export const CohortSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  ownerId: z.string(),
  ownerName: z.string(),
  postingPolicy: CohortPostingPolicySchema,
  expiresAt: z.iso.datetime(),
  isExpired: z.boolean(),
  memberCount: z.number().int(),
  /// The signed-in caller's own role in this cohort, or null if they can
  /// only see it because they're a platform admin — drives which actions
  /// (settings/members/posting) the web UI shows for this row.
  myRole: CohortMemberRoleSchema.nullable(),
  isOwner: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type CohortSummary = z.infer<typeof CohortSummarySchema>;

export const CohortMemberSchema = z.object({
  userId: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  role: CohortMemberRoleSchema,
  addedAt: z.iso.datetime(),
});
export type CohortMember = z.infer<typeof CohortMemberSchema>;

/// Looks the user up by whichever of email/phone is given — at least one
/// is required, checked in the service since which fields are set varies.
export const AddCohortMemberRequestSchema = z
  .object({
    email: z.string().optional(),
    phone: z.string().optional(),
    role: CohortMemberRoleSchema.default("MEMBER"),
  })
  .refine((data) => Boolean(data.email) || Boolean(data.phone), {
    error: "Provide an email or a phone number",
    path: ["phone"],
  });
export type AddCohortMemberRequest = z.infer<typeof AddCohortMemberRequestSchema>;

export const UpdateCohortMemberRoleRequestSchema = z.object({
  role: CohortMemberRoleSchema,
});
export type UpdateCohortMemberRoleRequest = z.infer<typeof UpdateCohortMemberRoleRequestSchema>;

export const CohortMessageSchema = z.object({
  id: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  authorAvatarUrl: z.string().nullable(),
  body: z.string(),
  createdAt: z.iso.datetime(),
});
export type CohortMessage = z.infer<typeof CohortMessageSchema>;

export const SendCohortMessageRequestSchema = z.object({
  body: z.string().min(1),
});
export type SendCohortMessageRequest = z.infer<typeof SendCohortMessageRequestSchema>;
