import { z } from "zod";

export const UserRoleTypeSchema = z.enum(["LEARNER", "INSTRUCTOR", "ADMIN"]);
export type UserRoleType = z.infer<typeof UserRoleTypeSchema>;

export const RegisterRequestSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
  // Optional, taken as-entered (no WhatsApp verification round-trip) — used
  // to send reminders/course updates if provided.
  phone: z.string().min(7).max(20).optional(),
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

/// Self-service edit of the signed-in user's own identity fields — never
/// touches roles/password (see ResetPasswordRequestSchema for that).
export const UpdateProfileRequestSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email().optional(),
  phone: z.string().min(7).max(20).nullable().optional(),
});

export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;

export const LoginRequestSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const MeResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  roles: z.array(UserRoleTypeSchema),
  /// Set only for INSTRUCTOR accounts — links to their public profile slug.
  instructorSlug: z.string().nullable(),
  phone: z.string().nullable(),
  /// Whether this user currently receives proactive WhatsApp sends
  /// (reminders/offers) — independent of whether `phone` is set at all.
  whatsappOptedIn: z.boolean(),
});

export type MeResponse = z.infer<typeof MeResponseSchema>;

export const AuthSessionResponseSchema = z.object({
  token: z.string(),
  user: MeResponseSchema,
});

export type AuthSessionResponse = z.infer<typeof AuthSessionResponseSchema>;

export const ForgotPasswordRequestSchema = z.object({
  email: z.email(),
});

export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;

export const ResetPasswordRequestSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8),
});

export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequestSchema>;
