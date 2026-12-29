import { z } from "zod";

export const CreateLinkTokenResponseSchema = z.object({
  token: z.string(),
  waMeUrl: z.string(),
  expiresAt: z.iso.datetime(),
});
export type CreateLinkTokenResponse = z.infer<typeof CreateLinkTokenResponseSchema>;

export const UpdateNotificationPreferenceRequestSchema = z.object({
  optedIn: z.boolean(),
});

export type UpdateNotificationPreferenceRequest = z.infer<
  typeof UpdateNotificationPreferenceRequestSchema
>;

export const NotificationPreferenceResponseSchema = z.object({
  optedIn: z.boolean(),
});

export type NotificationPreferenceResponse = z.infer<typeof NotificationPreferenceResponseSchema>;

export const WhatsAppBroadcastAudienceSchema = z.enum([
  "ALL",
  "INSTRUCTORS",
  "LEARNERS",
  "CUSTOM_PHONE",
]);
export type WhatsAppBroadcastAudience = z.infer<typeof WhatsAppBroadcastAudienceSchema>;

export const CreateBroadcastRequestSchema = z
  .object({
    body: z.string().min(1).max(1000),
    courseId: z.string().optional(),
    audience: WhatsAppBroadcastAudienceSchema.default("ALL"),
    customPhone: z.string().optional(),
  })
  .refine((data) => data.audience !== "CUSTOM_PHONE" || Boolean(data.customPhone), {
    error: "Enter a phone number to send to.",
    path: ["customPhone"],
  });
export type CreateBroadcastRequest = z.infer<typeof CreateBroadcastRequestSchema>;

export const WhatsAppBroadcastSchema = z.object({
  id: z.string(),
  body: z.string(),
  courseId: z.string().nullable(),
  audience: WhatsAppBroadcastAudienceSchema,
  customPhone: z.string().nullable(),
  status: z.string(),
  sentCount: z.number().int(),
  createdAt: z.iso.datetime(),
});
export type WhatsAppBroadcast = z.infer<typeof WhatsAppBroadcastSchema>;

export const WhatsAppSessionStatusSchema = z.object({
  status: z.string(),
});
export type WhatsAppSessionStatus = z.infer<typeof WhatsAppSessionStatusSchema>;

export const WhatsAppQrSchema = z.object({
  qrDataUrl: z.string().nullable(),
});
export type WhatsAppQr = z.infer<typeof WhatsAppQrSchema>;

export const WhatsAppLinkNumberSchema = z.object({
  number: z.string().nullable(),
  updatedAt: z.iso.datetime().nullable(),
});
export type WhatsAppLinkNumberValue = z.infer<typeof WhatsAppLinkNumberSchema>;

export const SetWhatsAppLinkNumberRequestSchema = z.object({
  number: z.string().min(7).max(20),
});
export type SetWhatsAppLinkNumberRequest = z.infer<typeof SetWhatsAppLinkNumberRequestSchema>;
