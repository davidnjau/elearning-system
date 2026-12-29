import { z } from "zod";

export const UserRoleTypeSchema = z.enum(["LEARNER", "INSTRUCTOR", "ADMIN"]);

export const RegisterRequestSchema = z.object({
  name: z.string().min(1),
  email: z.email(),
  password: z.string().min(8),
  // Optional, taken as-entered (no WhatsApp verification round-trip) — used
  // to send reminders/course updates if provided.
  phone: z.string().min(7).max(20).optional(),
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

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
});

export type MeResponse = z.infer<typeof MeResponseSchema>;

export const AuthSessionResponseSchema = z.object({
  token: z.string(),
  user: MeResponseSchema,
});

export type AuthSessionResponse = z.infer<typeof AuthSessionResponseSchema>;
