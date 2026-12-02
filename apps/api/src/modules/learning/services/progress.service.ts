import type { CertificateStatus, DashboardResponse } from "@centop/contracts";
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { CertificateRequestRepository } from "../repositories/certificate-request.repository.js";
import {
  EnrollmentRepository,
  type EnrollmentWithCourse,
} from "../repositories/enrollment.repository.js";
import { LessonLookupRepository } from "../repositories/lesson-lookup.repository.js";
import { LessonProgressRepository } from "../repositories/lesson-progress.repository.js";

import { CompletionService } from "./completion.service.js";

@Injectable()
export class ProgressService {
  constructor(
    private readonly lessonLookupRepository: LessonLookupRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly lessonProgressRepository: LessonProgressRepository,
    private readonly certificateRequestRepository: CertificateRequestRepository,
    private readonly completionService: CompletionService,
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
