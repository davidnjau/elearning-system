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
  isSystem: z.boolean(),
  createdAt: z.iso.datetime(),
});
export type CohortMessage = z.infer<typeof CohortMessageSchema>;

export const SendCohortMessageRequestSchema = z.object({
  body: z.string().min(1),
});
export type SendCohortMessageRequest = z.infer<typeof SendCohortMessageRequestSchema>;

/// Keyset pagination, not page-number based — a chat thread is append-only
/// and unbounded, so "before this message" stays correct even as new
/// messages arrive, unlike an offset that shifts under you.
export const CohortMessagesQuerySchema = z.object({
  /// Fetch the page of messages immediately before this one (older
  /// history) — omit for the initial "most recent N" load.
  before: z.iso.datetime().optional(),
  /// Fetch only messages strictly after this one (new arrivals since the
  /// caller's last-seen message) — mutually exclusive with `before`.
  after: z.iso.datetime().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});
export type CohortMessagesQuery = z.infer<typeof CohortMessagesQuerySchema>;

export const CohortMessagePageSchema = z.object({
  messages: z.array(CohortMessageSchema),
  /// Whether an older page exists beyond this one — only meaningful for a
  /// `before`/initial fetch; always false for an `after` poll.
  hasMore: z.boolean(),
});
export type CohortMessagePage = z.infer<typeof CohortMessagePageSchema>;
