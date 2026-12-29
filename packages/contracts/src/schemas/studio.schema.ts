import { z } from "zod";

import { CertificateModeSchema, CourseFormatSchema, CourseStatusSchema } from "./course.schema.js";
import { GateInputSchema } from "./gate.schema.js";
import { QuizInputSchema } from "./quiz.schema.js";

/// The instructor-facing lesson-type picker offers Video/Reading/Activity/
/// Quiz — "Activity" maps to the existing ASSIGNMENT enum value, the
/// closest fit among the full LessonType enum. AUDIO/FIELD_TASK/LIVE stay
/// deferred (not needed by the quiz/gating feature set).
export const StudioLessonTypeSchema = z.enum(["VIDEO", "READING", "ASSIGNMENT", "QUIZ"]);

/// Per-type content draft — switching the builder's active content-type tab
/// never discards the other types' drafts, so each type keeps its own slot
/// here instead of one field shared by whichever type is currently active.
/// `type` above says which slot is the lesson's effective, learner-facing
/// content; the others are retained so instructors can switch back and forth
/// without losing work.
export const StudioLessonContentSchema = z.object({
  video: z.string().optional(),
  videoUrl: z.string().optional(),
  article: z.string().optional(),
  practicalTask: z.string().optional(),
});

export type StudioLessonContent = z.infer<typeof StudioLessonContentSchema>;

export const StudioLessonSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  type: StudioLessonTypeSchema,
  durationMinutes: z.number().int().min(1),
  position: z.number().int(),
  isPreview: z.boolean().default(false),
  isRequired: z.boolean().default(true),
  content: StudioLessonContentSchema.default({}),
  quiz: QuizInputSchema.nullable().optional(),
  gates: z.array(GateInputSchema).default([]),
});

export type StudioLesson = z.infer<typeof StudioLessonSchema>;

export const StudioModuleSchema = z.object({
  id: z.string().optional(),
  title: z.string(),
  summary: z.string().nullable().optional(),
  position: z.number().int(),
  lessons: z.array(StudioLessonSchema),
  gates: z.array(GateInputSchema).default([]),
});

export type StudioModule = z.infer<typeof StudioModuleSchema>;

export const StudioCourseInputSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  categorySlug: z.string().min(1),
  format: CourseFormatSchema,
  /// Whole-shilling amount typed by the instructor (not minor units) — 0 = free.
  priceKsh: z.number().int().min(0),
  certificateMode: CertificateModeSchema.default("AUTO"),
  certificateMinScorePct: z.number().int().min(1).max(100).nullable().optional(),
  thumbnailUrl: z.string().nullable().optional(),
});

export type StudioCourseInput = z.infer<typeof StudioCourseInputSchema>;

export const StudioCurriculumInputSchema = z.object({
  modules: z.array(StudioModuleSchema),
});

export type StudioCurriculumInput = z.infer<typeof StudioCurriculumInputSchema>;

/// The "New course" form and the module builder are one page/one save in
/// this task's scope (see the implementation plan) — a course is never
/// created with zero modules, so creation takes both at once.
export const StudioCreateCourseRequestSchema = StudioCourseInputSchema.extend({
  modules: z.array(StudioModuleSchema),
});

export type StudioCreateCourseRequest = z.infer<typeof StudioCreateCourseRequestSchema>;

export const StudioSettingsRequestSchema = StudioCourseInputSchema;

export type StudioSettingsRequest = z.infer<typeof StudioSettingsRequestSchema>;

export const StudioCourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.object({ slug: z.string(), name: z.string() }),
  format: CourseFormatSchema,
  priceKsh: z.number().int(),
  status: CourseStatusSchema,
  modules: z.array(StudioModuleSchema),
  totalLessonCount: z.number().int(),
  totalDurationMinutes: z.number().int(),
  certificateMode: CertificateModeSchema,
  certificateMinScorePct: z.number().int().nullable(),
  thumbnailUrl: z.string().nullable(),
});

export type StudioCourse = z.infer<typeof StudioCourseSchema>;

export const StudioValidationIssueSchema = z.object({
  itemId: z.string(),
  message: z.string(),
});

export type StudioValidationIssue = z.infer<typeof StudioValidationIssueSchema>;

/// Per-item PATCH payloads for the side sheet's "save without closing"
/// behavior — a module patch omits `lessons` since module/lesson curriculum
/// edits are saved independently through their own endpoints.
export const StudioLessonPatchSchema = StudioLessonSchema;
export type StudioLessonPatch = z.infer<typeof StudioLessonPatchSchema>;

export const StudioModulePatchSchema = StudioModuleSchema.omit({ lessons: true });
export type StudioModulePatch = z.infer<typeof StudioModulePatchSchema>;
