import { z } from "zod";

export const ArticleSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  category: z.string(),
  readMinutes: z.number().int(),
  coverKey: z.string().nullable(),
  publishedAt: z.iso.datetime().nullable(),
});

export type ArticleSummary = z.infer<typeof ArticleSummarySchema>;
