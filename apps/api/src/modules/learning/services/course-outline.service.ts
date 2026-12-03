import type { CourseOutline } from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import type { GateEvaluation, Reason } from "../domain/evaluate-gates.domain.js";
import { EnrollmentRepository } from "../repositories/enrollment.repository.js";
import { LessonProgressRepository } from "../repositories/lesson-progress.repository.js";

import { GateService } from "./gate.service.js";

const NO_GATE_EVALUATIONS: {
  moduleEvaluations: Map<string, GateEvaluation>;
  lessonEvaluations: Map<string, GateEvaluation>;
} = {
  moduleEvaluations: new Map(),
  lessonEvaluations: new Map(),
};

/// Lesson.content stores a draft per content-type tab so switching the
/// builder's active tab never discards the others — only the slot matching
/// the lesson's own `type` is ever shown to learners.
function activeContentBody(type: string, content: unknown): string | undefined {
  const typed = content as { video?: string; article?: string; practicalTask?: string };
  if (type === "VIDEO") return typed.video;
  if (type === "READING") return typed.article;
  if (type === "ASSIGNMENT") return typed.practicalTask;
  return undefined;
}

function fallbackLessonContent(type: string, body: string | undefined): string {
  if (body) return body;
  switch (type) {
    case "VIDEO":
      return "Video lesson — playback isn't wired up in this preview.";
    case "ASSIGNMENT":
      return "Complete the described activity, then add your notes below.";
    default:
      return "Lesson content coming soon.";
  }
}

@Injectable()
export class CourseOutlineService {
  constructor(
    private readonly courseRepository: CourseRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly lessonProgressRepository: LessonProgressRepository,
    private readonly gateService: GateService,
  ) {}

  async getOutline(userId: string | null, courseSlug: string): Promise<CourseOutline> {
    const course = await this.courseRepository.findPublishedBySlugWithOutline(courseSlug);
    if (!course) {
      throw new NotFoundException(`Course "${courseSlug}" not found`);
    }

    const modules = course.publishedVersion?.modules ?? [];
    const allLessons = modules.flatMap((courseModule) => courseModule.lessons);

    const enrollment = userId
      ? await this.enrollmentRepository.findByUserAndCourse(userId, course.id)
      : null;
    const enrolled = Boolean(enrollment);

    const progressByLessonId = new Map(
      enrolled && userId
        ? (
            await this.lessonProgressRepository.findByUserAndLessonIds(
              userId,
              allLessons.map((lesson) => lesson.id),
            )
          ).map((progress) => [progress.lessonId, progress] as const)
        : [],
    );
    const completedLessonIds = new Set(
      [...progressByLessonId.values()].filter((p) => p.completedAt).map((p) => p.lessonId),
    );

    // Anonymous/unenrolled viewers can't have gates evaluated against them
    // (there's no enrollment) — they keep the existing preview-only rule.
    const { moduleEvaluations, lessonEvaluations } = enrollment
      ? await this.gateService.evaluateCourse(
          enrollment,
          modules.map((courseModule) => ({
            id: courseModule.id,
            lessons: courseModule.lessons.map((lesson) => ({
              id: lesson.id,
              isRequired: lesson.isRequired,
              type: lesson.type,
              quizId: lesson.quiz?.id ?? null,
            })),
          })),
          completedLessonIds,
        )
      : NO_GATE_EVALUATIONS;

    let completedLessonCount = 0;
    let nextLessonId: string | null = null;

    const outlineModules = modules.map((courseModule) => {
      const moduleEval = moduleEvaluations.get(courseModule.id);
      const moduleLocked = enrolled && !(moduleEval?.unlocked ?? true);
      const moduleReasons: Reason[] = moduleEval?.reasons ?? [];

      return {
        title: courseModule.title,
        position: courseModule.position,
        locked: moduleLocked,
        reasons: moduleReasons,
        lessons: courseModule.lessons.map((lesson) => {
          let locked: boolean;
          let reasons: Reason[];
          if (!enrolled) {
            locked = !lesson.isPreview;
            reasons = [];
          } else {
            const lessonEval = lessonEvaluations.get(lesson.id);
            locked = !(lessonEval?.unlocked ?? true);
            reasons = lessonEval?.reasons ?? [];
          }

          const progress = progressByLessonId.get(lesson.id);
          const completed = Boolean(progress?.completedAt);
          if (completed) completedLessonCount += 1;
          if (!locked && !completed && nextLessonId === null) {
            nextLessonId = lesson.id;
          }

          return {
            id: lesson.id,
            title: lesson.title,
            type: lesson.type,
            durationMinutes: lesson.durationMinutes,
            position: lesson.position,
            isPreview: lesson.isPreview,
            locked,
            reasons,
            quizId: lesson.quiz?.id ?? null,
            completed,
            note: progress?.note ?? null,
            content: locked
              ? null
              : fallbackLessonContent(lesson.type, activeContentBody(lesson.type, lesson.content)),
          };
        }),
      };
    });

    const totalLessonCount = allLessons.length;

    return {
      courseSlug: course.slug,
      courseTitle: course.title,
      enrolled,
      modules: outlineModules,
      completedLessonCount,
      totalLessonCount,
      percentComplete:
        totalLessonCount > 0 ? Math.round((completedLessonCount / totalLessonCount) * 100) : 0,
      nextLessonId,
    };
  }
}
