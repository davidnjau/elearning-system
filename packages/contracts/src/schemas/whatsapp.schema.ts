import { z } from "zod";

export const CreateLinkTokenResponseSchema = z.object({
  token: z.string(),
  waMeUrl: z.string(),
  expiresAt: z.iso.datetime(),
});
export type CreateLinkTokenResponse = z.infer<typeof CreateLinkTokenResponseSchema>;

export const CreateBroadcastRequestSchema = z.object({
  body: z.string().min(1).max(1000),
  courseId: z.string().optional(),
});
export type CreateBroadcastRequest = z.infer<typeof CreateBroadcastRequestSchema>;

export const WhatsAppBroadcastSchema = z.object({
  id: z.string(),
  body: z.string(),
  courseId: z.string().nullable(),
  status: z.string(),
  sentCount: z.number().int(),
  createdAt: z.iso.datetime(),
});
export type WhatsAppBroadcast = z.infer<typeof WhatsAppBroadcastSchema>;
