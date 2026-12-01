import { z } from "zod";

import { CourseSummarySchema } from "./course.schema.js";

export const InstructorSummarySchema = z.object({
  slug: z.string(),
  name: z.string(),
  headline: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  expertiseTags: z.array(z.string()),
  courseCount: z.number().int(),
});

export type InstructorSummary = z.infer<typeof InstructorSummarySchema>;

export const InstructorProfileSchema = InstructorSummarySchema.extend({
  bio: z.string().nullable(),
  courses: z.array(CourseSummarySchema),
});

export type InstructorProfile = z.infer<typeof InstructorProfileSchema>;
