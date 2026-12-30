import type {
  AccountSummary,
  CertificateStatus,
  DashboardResponse,
  StudioLessonContent,
} from "@centop/contracts";
import type { LessonType } from "@centop/db";
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { CertificateRequestRepository } from "../repositories/certificate-request.repository.js";
import {
  EnrollmentRepository,
  type EnrollmentWithCourse,
} from "../repositories/enrollment.repository.js";
import { LessonLookupRepository } from "../repositories/lesson-lookup.repository.js";
import { LessonProgressRepository } from "../repositories/lesson-progress.repository.js";

import { CompletionService } from "./completion.service.js";
import { GateService } from "./gate.service.js";

export type NextLessonResult =
  | { status: "not-enrolled" }
  | { status: "no-course" }
  | { status: "complete" }
  | { status: "locked"; reason: string }
  | {
      status: "lesson";
      enrollmentId: string;
      lesson: {
        id: string;
        title: string;
        type: LessonType;
        content: StudioLessonContent;
        quizId: string | null;
      };
    };

@Injectable()
export class ProgressService {
  constructor(
    private readonly lessonLookupRepository: LessonLookupRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly lessonProgressRepository: LessonProgressRepository,
    private readonly certificateRequestRepository: CertificateRequestRepository,
    private readonly completionService: CompletionService,
    private readonly courseRepository: CourseRepository,
    private readonly gateService: GateService,
  ) {}

  async completeLesson(userId: string, lessonId: string): Promise<void> {
    const enrollment = await this.assertEnrolledInLessonCourse(userId, lessonId);
    await this.lessonProgressRepository.markComplete(userId, lessonId);
    await this.completionService.onLessonCompleted(userId, enrollment.id);
  }

  async saveNote(userId: string, lessonId: string, note: string): Promise<void> {
    await this.assertEnrolledInLessonCourse(userId, lessonId);
    await this.lessonProgressRepository.saveNote(userId, lessonId, note);
  }

  async getDashboard(userId: string): Promise<DashboardResponse> {
    const enrollments = await this.enrollmentRepository.listByUser(userId);

    const enrollmentSummaries = await Promise.all(
      enrollments.map(async (enrollment) => {
        const modules = enrollment.course.publishedVersion?.modules ?? [];
        const lessons = modules.flatMap((courseModule) => courseModule.lessons);
        const progress = await this.lessonProgressRepository.findByUserAndLessonIds(
          userId,
          lessons.map((lesson) => lesson.id),
        );
        const completedIds = new Set(
          progress.filter((row) => row.completedAt).map((row) => row.lessonId),
        );
        const nextLesson = lessons.find((lesson) => !completedIds.has(lesson.id));
        const totalLessonCount = lessons.length;
        const completedLessonCount = completedIds.size;
        const certificateStatus = await this.computeCertificateStatus(enrollment);

        return {
          courseSlug: enrollment.course.slug,
          courseTitle: enrollment.course.title,
          thumbnailUrl: enrollment.course.thumbnailUrl,
          categoryName: enrollment.course.category.name,
          format: enrollment.course.format,
          completedLessonCount,
          totalLessonCount,
          percentComplete:
            totalLessonCount > 0 ? Math.round((completedLessonCount / totalLessonCount) * 100) : 0,
          nextLessonTitle: nextLesson?.title ?? null,
          certificateStatus,
        };
      }),
    );

    return { enrollments: enrollmentSummaries };
  }

  /// Learner's own learning summary for the My Profile page — counts and
  /// estimated spend across every enrollment, independent of per-course
  /// detail (see getDashboard for that).
  async getAccountSummary(userId: string): Promise<AccountSummary> {
    const enrollments = await this.enrollmentRepository.listByUser(userId);

    let coursesCompleted = 0;
    let paidCoursesCount = 0;
    let freeCoursesCount = 0;
    let amountSpentMinor = 0;

    for (const enrollment of enrollments) {
      if (enrollment.course.isFree) {
        freeCoursesCount += 1;
      } else {
        paidCoursesCount += 1;
        amountSpentMinor += enrollment.course.priceMinor;
      }

      const lessons = (enrollment.course.publishedVersion?.modules ?? []).flatMap(
        (courseModule) => courseModule.lessons,
      );
      if (lessons.length === 0) continue;

      const progress = await this.lessonProgressRepository.findByUserAndLessonIds(
        userId,
        lessons.map((lesson) => lesson.id),
      );
      const completedIds = new Set(
        progress.filter((row) => row.completedAt).map((row) => row.lessonId),
      );
      if (lessons.every((lesson) => completedIds.has(lesson.id))) coursesCompleted += 1;
    }

    return {
      coursesStarted: enrollments.length,
      coursesCompleted,
      paidCoursesCount,
      freeCoursesCount,
      amountSpentKsh: Math.round(amountSpentMinor / 100),
      isEstimate: true,
    };
  }

  /// null = nothing to show on the dashboard (no certificate mode, or the
  /// course just isn't complete yet — not treated as an actionable state
  /// here). PENDING/REJECTED/ISSUED surface a banner.
  private async computeCertificateStatus(
    enrollment: EnrollmentWithCourse,
  ): Promise<CertificateStatus | null> {
    if (enrollment.certificateIssuedAt) return "ISSUED";
    if (enrollment.course.certificateMode === "NONE") return null;

    const request = await this.certificateRequestRepository.findByEnrollmentId(enrollment.id);
    if (request?.status === "PENDING") return "PENDING";
    if (request?.status === "REJECTED") return "REJECTED";
    return null;
  }

  /// Resolves the next lesson a learner should see when "continuing" a
  /// course through a linear interface like the WhatsApp bot — the first
  /// incomplete lesson in course order, respecting the same gate rules the
  /// web course player enforces (see GateService.evaluateCourse).
  async findNextLesson(userId: string, courseSlug: string): Promise<NextLessonResult> {
    const course = await this.courseRepository.findPublishedBySlugWithOutline(courseSlug);
    if (!course) return { status: "no-course" };

    const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, course.id);
    if (!enrollment) return { status: "not-enrolled" };

    const modules = course.publishedVersion?.modules ?? [];
    const allLessons = modules.flatMap((courseModule) => courseModule.lessons);
    if (allLessons.length === 0) return { status: "complete" };

    const progress = await this.lessonProgressRepository.findByUserAndLessonIds(
      userId,
      allLessons.map((lesson) => lesson.id),
    );
    const completedIds = new Set(
      progress.filter((row) => row.completedAt).map((row) => row.lessonId),
    );

    const nextLesson = allLessons.find((lesson) => !completedIds.has(lesson.id));
    if (!nextLesson) return { status: "complete" };

    const { lessonEvaluations } = await this.gateService.evaluateCourse(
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
      completedIds,
    );
    const evaluation = lessonEvaluations.get(nextLesson.id);
    if (evaluation && !evaluation.unlocked) {
      return {
        status: "locked",
        reason: evaluation.reasons[0]?.message ?? "This lesson is locked",
      };
    }

    return {
      status: "lesson",
      enrollmentId: enrollment.id,
      lesson: {
        id: nextLesson.id,
        title: nextLesson.title,
        type: nextLesson.type,
        content: nextLesson.content as StudioLessonContent,
        quizId: nextLesson.quiz?.id ?? null,
      },
    };
  }

  private async assertEnrolledInLessonCourse(
    userId: string,
    lessonId: string,
  ): Promise<{ id: string }> {
    const courseId = await this.lessonLookupRepository.findCourseIdForLesson(lessonId);
    if (!courseId) {
      throw new NotFoundException(`Lesson "${lessonId}" not found`);
    }
    const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) {
      throw new ForbiddenException("Enroll in this course to track progress");
    }
    return enrollment;
  }
}
