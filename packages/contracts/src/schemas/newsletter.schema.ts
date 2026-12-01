import { z } from "zod";

export const NewsletterSubscribeRequestSchema = z.object({
  email: z.email(),
});

export type NewsletterSubscribeRequest = z.infer<typeof NewsletterSubscribeRequestSchema>;

export const NewsletterSubscribeResponseSchema = z.object({
  status: z.enum(["pending_confirmation", "already_subscribed"]),
});

export type NewsletterSubscribeResponse = z.infer<typeof NewsletterSubscribeResponseSchema>;
