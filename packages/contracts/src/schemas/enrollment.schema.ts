import { z } from "zod";

import { LessonTypeSchema } from "./course.schema.js";
import { CertificateStatusSchema, ReasonSchema } from "./gate.schema.js";

export const EnrollResponseSchema = z.object({
  enrolled: z.literal(true),
  alreadyEnrolled: z.boolean(),
});

export type EnrollResponse = z.infer<typeof EnrollResponseSchema>;

export const OutlineLessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  type: LessonTypeSchema,
  durationMinutes: z.number().int(),
  position: z.number().int(),
  isPreview: z.boolean(),
  /// True when the lesson can be opened: either the free preview lesson,
  /// or any lesson once the viewer is enrolled AND all its gates pass.
  /// Locked lessons never ship `content` in the outline response.
  locked: z.boolean(),
  /// Why it's locked, when it is — empty when `locked` is false.
  reasons: z.array(ReasonSchema).default([]),
  quizId: z.string().nullable().optional(),
  completed: z.boolean(),
  note: z.string().nullable(),
  content: z.string().nullable(),
});

export const OutlineModuleSchema = z.object({
  title: z.string(),
  position: z.number().int(),
  locked: z.boolean(),
  reasons: z.array(ReasonSchema).default([]),
  lessons: z.array(OutlineLessonSchema),
});

export const CourseOutlineSchema = z.object({
  courseSlug: z.string(),
  courseTitle: z.string(),
  enrolled: z.boolean(),
  modules: z.array(OutlineModuleSchema),
  completedLessonCount: z.number().int(),
  totalLessonCount: z.number().int(),
  percentComplete: z.number().int(),
  /// First unlocked, incomplete lesson id — the player's default selection.
  nextLessonId: z.string().nullable(),
});

export type CourseOutline = z.infer<typeof CourseOutlineSchema>;

export const DashboardEnrollmentSchema = z.object({
  courseSlug: z.string(),
  courseTitle: z.string(),
  thumbnailUrl: z.string().nullable(),
  categoryName: z.string(),
  format: z.string(),
  completedLessonCount: z.number().int(),
  totalLessonCount: z.number().int(),
  percentComplete: z.number().int(),
  nextLessonTitle: z.string().nullable(),
  certificateStatus: CertificateStatusSchema.nullable(),
});

export const DashboardResponseSchema = z.object({
  enrollments: z.array(DashboardEnrollmentSchema),
});

export type DashboardResponse = z.infer<typeof DashboardResponseSchema>;

export const SaveLessonNoteRequestSchema = z.object({
  note: z.string().max(5000),
});

export type SaveLessonNoteRequest = z.infer<typeof SaveLessonNoteRequestSchema>;
