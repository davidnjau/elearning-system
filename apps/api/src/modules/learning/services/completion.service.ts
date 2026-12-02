import { Injectable } from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { CertificateRequestRepository } from "../repositories/certificate-request.repository.js";
import { EnrollmentRepository } from "../repositories/enrollment.repository.js";
import { LessonProgressRepository } from "../repositories/lesson-progress.repository.js";
import { QuizAttemptRepository } from "../repositories/quiz-attempt.repository.js";

@Injectable()
export class CompletionService {
  constructor(
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly courseRepository: CourseRepository,
    private readonly lessonProgressRepository: LessonProgressRepository,
    private readonly quizAttemptRepository: QuizAttemptRepository,
    private readonly certificateRequestRepository: CertificateRequestRepository,
  ) {}

  /// Call after any lesson (reading/video/assignment "Complete lesson", or
  /// a passed quiz attempt) is marked complete. Recomputes whether the
  /// course is now fully complete and, if so, branches on
  /// Course.certificateMode. Deliberately no real Certificate/PDF issuance
  /// here — AUTO just flips Enrollment.certificateIssuedAt, a flag the
  /// dashboard reads; INSTRUCTOR_APPROVAL creates a CertificateRequest for
  /// the instructor's Approvals inbox.
  async onLessonCompleted(userId: string, enrollmentId: string): Promise<void> {
    const enrollment = await this.enrollmentRepository.findById(enrollmentId);
    if (!enrollment) return;

    const course = await this.courseRepository.findPublishedByIdWithOutline(enrollment.courseId);
    const modules = course?.publishedVersion?.modules ?? [];
    const allLessons = modules.flatMap((module) => module.lessons);
    const requiredLessons = allLessons.filter((lesson) => lesson.isRequired);
    if (requiredLessons.length === 0) return;

    const progress = await this.lessonProgressRepository.findByUserAndLessonIds(
      userId,
      requiredLessons.map((lesson) => lesson.id),
    );
    const completedIds = new Set(
      progress.filter((row) => row.completedAt).map((row) => row.lessonId),
    );
    const allComplete = requiredLessons.every((lesson) => completedIds.has(lesson.id));
    if (!allComplete || !course) return;

    if (course.certificateMode === "NONE") return;

    const quizIds = allLessons.flatMap((lesson) => (lesson.quiz ? [lesson.quiz.id] : []));
    const bestScoreByQuizId = await this.quizAttemptRepository.findBestScoresForEnrollment(
      enrollmentId,
      quizIds,
    );
    const quizScores = allLessons.flatMap((lesson) =>
      lesson.quiz
        ? [{ quizTitle: lesson.title, bestScorePct: bestScoreByQuizId.get(lesson.quiz.id) ?? 0 }]
        : [],
    );

    if (course.certificateMode === "AUTO") {
      const meetsMinScore =
        course.certificateMinScorePct === null ||
        quizScores.length === 0 ||
        average(quizScores.map((score) => score.bestScorePct)) >= course.certificateMinScorePct;
      if (meetsMinScore) {
        await this.enrollmentRepository.markCertificateIssued(enrollmentId);
      }
      return;
    }

    // INSTRUCTOR_APPROVAL
    await this.certificateRequestRepository.upsertPending(enrollmentId, {
      completedAt: new Date().toISOString(),
      quizScores,
      notes: [],
    });
  }
}

function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}
