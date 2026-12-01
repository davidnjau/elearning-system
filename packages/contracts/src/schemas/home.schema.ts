import { z } from "zod";

import { ArticleSummarySchema } from "./article.schema.js";
import { CourseSummarySchema } from "./course.schema.js";
import { InstructorSummarySchema } from "./instructor.schema.js";

export const HomeStatsSchema = z.object({
  learners: z.number().int(),
  publishedCourses: z.number().int(),
  /// Honest 0 until the Certificate table exists (Phase 5) — never faked.
  certificates: z.number().int(),
  countries: z.number().int(),
});

export type HomeStats = z.infer<typeof HomeStatsSchema>;

const PartnerSchema = z.object({
  name: z.string(),
  logoUrl: z.string().nullable(),
});

const TestimonialSchema = z.object({
  quote: z.string(),
  authorName: z.string(),
  authorRole: z.string(),
});

export const HomeResponseSchema = z.object({
  stats: HomeStatsSchema,
  featuredCourses: z.array(CourseSummarySchema),
  featuredInstructors: z.array(InstructorSummarySchema),
  latestArticles: z.array(ArticleSummarySchema),
  // Empty until /admin site-content exists (Phase 6) — the page hides these
  // sections rather than rendering placeholder copy. See CLAUDE.md.
  partners: z.array(PartnerSchema),
  testimonial: TestimonialSchema.nullable(),
});

export type HomeResponse = z.infer<typeof HomeResponseSchema>;
