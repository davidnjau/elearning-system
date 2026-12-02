import { z } from "zod";

export const CourseLevelSchema = z.enum(["INTRODUCTORY", "INTERMEDIATE", "ADVANCED"]);
export type CourseLevel = z.infer<typeof CourseLevelSchema>;
export const CourseFormatSchema = z.enum(["SELF_PACED", "LIVE", "HYBRID"]);
export type CourseFormat = z.infer<typeof CourseFormatSchema>;
export const CourseStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "CHANGES_REQUESTED",
  "PUBLISHED",
  "ARCHIVED",
  "DEACTIVATED",
]);
export type CourseStatus = z.infer<typeof CourseStatusSchema>;
export const CertificateModeSchema = z.enum(["AUTO", "INSTRUCTOR_APPROVAL", "NONE"]);
export type CertificateMode = z.infer<typeof CertificateModeSchema>;
export const LessonTypeSchema = z.enum([
  "VIDEO",
  "AUDIO",
  "READING",
  "QUIZ",
  "ASSIGNMENT",
  "FIELD_TASK",
  "LIVE",
]);
export type LessonType = z.infer<typeof LessonTypeSchema>;

const CourseInstructorRefSchema = z.object({
  name: z.string(),
  slug: z.string(),
});

const CourseCategoryRefSchema = z.object({
  slug: z.string(),
  name: z.string(),
});

export const CourseSummarySchema = z.object({
  slug: z.string(),
  title: z.string(),
  subtitle: z.string().nullable(),
  category: CourseCategoryRefSchema,
  thumbnailUrl: z.string().nullable(),
  format: CourseFormatSchema,
  level: CourseLevelSchema,
  language: z.string(),
  /// Integer minor units (1/100 KES) — divide by 100 before display.
  priceMinor: z.number().int(),
  currency: z.string(),
  isFree: z.boolean(),
  durationMinutes: z.number().int(),
  lessonCount: z.number().int(),
  moduleCount: z.number().int(),
  instructor: CourseInstructorRefSchema,
  ratingAvg: z.number(),
  ratingCount: z.number().int(),
  enrollmentCount: z.number().int(),
  /// Real per-course total weeks (restores the prototype's dropped
  /// duration/durationHours fields) — null for courses seeded before B9's
  /// data fix or instructor-created drafts that haven't set it.
  durationWeeks: z.number().int().nullable(),
  capstoneProject: z.string().nullable(),
});

export type CourseSummary = z.infer<typeof CourseSummarySchema>;

export const CourseDetailSchema = CourseSummarySchema.extend({
  description: z.string(),
  outcomes: z.array(z.string()),
  audience: z.string().nullable(),
  certificateMode: CertificateModeSchema,
  certificateMinScorePct: z.number().int().nullable(),
  moduleCount: z.number().int(),
});

export type CourseDetail = z.infer<typeof CourseDetailSchema>;

export const CurriculumLessonSchema = z.object({
  title: z.string(),
  type: LessonTypeSchema,
  durationMinutes: z.number().int(),
  isPreview: z.boolean(),
  isRequired: z.boolean(),
  position: z.number().int(),
});

export const CurriculumModuleSchema = z.object({
  title: z.string(),
  summary: z.string().nullable(),
  position: z.number().int(),
  lessons: z.array(CurriculumLessonSchema),
});

export const CourseCurriculumSchema = z.object({
  modules: z.array(CurriculumModuleSchema),
  totalDurationMinutes: z.number().int(),
  totalLessonCount: z.number().int(),
});

export type CourseCurriculum = z.infer<typeof CourseCurriculumSchema>;

export const CourseListQuerySchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  format: CourseFormatSchema.optional(),
  price: z.enum(["free", "paid"]).optional(),
  level: CourseLevelSchema.optional(),
  language: z.string().optional(),
  duration: z.enum(["under4h", "4to6h", "over6h"]).optional(),
  sort: z.enum(["popular", "newest", "price_asc", "price_desc", "rating"]).optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export type CourseListQuery = z.infer<typeof CourseListQuerySchema>;

const FacetCountSchema = z.object({
  value: z.string(),
  count: z.number().int(),
});

export const CourseListResponseSchema = z.object({
  items: z.array(CourseSummarySchema),
  nextCursor: z.string().nullable(),
  facets: z.object({
    category: z.array(FacetCountSchema),
    format: z.array(FacetCountSchema),
    level: z.array(FacetCountSchema),
    language: z.array(FacetCountSchema),
    price: z.array(FacetCountSchema),
    duration: z.array(FacetCountSchema),
  }),
});

export type CourseListResponse = z.infer<typeof CourseListResponseSchema>;
