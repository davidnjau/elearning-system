import type {
  QuizAttemptQuestionSchema,
  StartQuizAttemptResponse,
  SubmitQuizAttemptResponse,
} from "@centop/contracts";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { z } from "zod";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { gradeAttempt, type GradableQuestion } from "../domain/grading.domain.js";
import { EnrollmentRepository } from "../repositories/enrollment.repository.js";
import { LessonLookupRepository } from "../repositories/lesson-lookup.repository.js";
import { LessonProgressRepository } from "../repositories/lesson-progress.repository.js";
import { QuizAttemptRepository } from "../repositories/quiz-attempt.repository.js";
import { QuizRepository, type QuizWithQuestions } from "../repositories/quiz.repository.js";

import { CompletionService } from "./completion.service.js";
import { GateService } from "./gate.service.js";

const ATTEMPT_EXPIRY_GRACE_MS = 30_000;

type AttemptQuestion = z.infer<typeof QuizAttemptQuestionSchema>;

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}

@Injectable()
export class QuizService {
  constructor(
    private readonly quizRepository: QuizRepository,
    private readonly quizAttemptRepository: QuizAttemptRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly lessonProgressRepository: LessonProgressRepository,
    private readonly completionService: CompletionService,
    private readonly gateService: GateService,
    private readonly courseRepository: CourseRepository,
    private readonly lessonLookupRepository: LessonLookupRepository,
    private readonly userAuthRepository: UserAuthRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async startAttempt(userId: string, quizId: string): Promise<StartQuizAttemptResponse> {
    const quiz = await this.quizRepository.findById(quizId);
    if (!quiz) throw new NotFoundException(`Quiz "${quizId}" not found`);

    const enrollment = await this.resolveEnrollment(userId, quizId);
    await this.assertLessonUnlocked(userId, enrollment, quiz.lessonId);

    const totalAttempts = await this.quizAttemptRepository.countByQuizAndEnrollment(
      quizId,
      enrollment.id,
    );
    if (quiz.maxAttempts !== null && totalAttempts >= quiz.maxAttempts) {
      throw new ForbiddenException("No attempts left for this quiz");
    }

    if (quiz.cooldownMinutes > 0) {
      const latest = await this.quizAttemptRepository.findLatestByQuizAndEnrollment(
        quizId,
        enrollment.id,
      );
      if (latest?.submittedAt) {
        const nextAttemptAt = new Date(
          latest.submittedAt.getTime() + quiz.cooldownMinutes * 60_000,
        );
        if (nextAttemptAt > new Date()) {
          throw new ForbiddenException(`You can try again at ${nextAttemptAt.toISOString()}`);
        }
      }
    }

    const drawnQuestions = this.drawQuestions(quiz);
    const expiresAt = quiz.timeLimitMinutes
      ? new Date(Date.now() + quiz.timeLimitMinutes * 60_000)
      : null;

    const attempt = await this.quizAttemptRepository.create({
      quizId,
      enrollmentId: enrollment.id,
      questionIds: drawnQuestions.map((question) => question.id),
      expiresAt,
      attemptNo: totalAttempts + 1,
    });

    const questions: AttemptQuestion[] = drawnQuestions.map((question) => ({
      id: question.id,
      type: question.type,
      prompt: question.prompt,
      options: quiz.shuffleOptions
        ? shuffle(question.options as { id: string; text: string }[])
        : (question.options as { id: string; text: string }[]),
      points: question.points,
    }));

    return {
      attemptId: attempt.id,
      attemptNo: attempt.attemptNo,
      questions,
      expiresAt: expiresAt?.toISOString() ?? null,
      passMarkPct: quiz.passMarkPct,
    };
  }

  async submitAttempt(
    userId: string,
    attemptId: string,
    answers: Record<string, string[]>,
    source: "web" | "whatsapp" = "web",
  ): Promise<SubmitQuizAttemptResponse> {
    const attempt = await this.quizAttemptRepository.findById(attemptId);
    if (!attempt) throw new NotFoundException(`Attempt "${attemptId}" not found`);
    if (attempt.submittedAt) throw new ConflictException("This attempt was already submitted");

    const enrollment = await this.enrollmentRepository.findById(attempt.enrollmentId);
    if (enrollment?.userId !== userId) {
      throw new ForbiddenException("This attempt doesn't belong to you");
    }

    if (attempt.expiresAt && Date.now() > attempt.expiresAt.getTime() + ATTEMPT_EXPIRY_GRACE_MS) {
      throw new BadRequestException("This attempt's time limit has passed");
    }

    const quiz = await this.quizRepository.findById(attempt.quizId);
    if (!quiz) throw new NotFoundException(`Quiz "${attempt.quizId}" not found`);

    const drawnQuestionIds = attempt.questionIds as string[];
    const gradableQuestions: GradableQuestion[] = drawnQuestionIds.flatMap((questionId) => {
      const question = quiz.questions.find((item) => item.id === questionId);
      if (!question) return [];
      return [
        {
          id: question.id,
          type: question.type,
          correct: question.correct as string[],
          points: question.points,
        },
      ];
    });

    const { scorePct } = gradeAttempt(gradableQuestions, answers);
    const passed = scorePct >= quiz.passMarkPct;

    await this.quizAttemptRepository.update(attempt.id, {
      submittedAt: new Date(),
      answers,
      scorePct,
      passed,
    });

    if (passed) {
      await this.lessonProgressRepository.markComplete(userId, quiz.lessonId);
      await this.completionService.onLessonCompleted(userId, enrollment.id);
      // The chat flow already reports pass/fail inline — only ping
      // separately for web-origin attempts, to avoid double-notifying.
      if (source === "web") {
        await this.notifyQuizPassed(userId, quiz.lessonId, scorePct);
      }
    }

    const totalAttempts = await this.quizAttemptRepository.countByQuizAndEnrollment(
      quiz.id,
      enrollment.id,
    );
    const attemptsLeft =
      quiz.maxAttempts === null ? null : Math.max(0, quiz.maxAttempts - totalAttempts);
    const nextAttemptAt =
      quiz.cooldownMinutes > 0 && attemptsLeft !== 0
        ? new Date(Date.now() + quiz.cooldownMinutes * 60_000).toISOString()
        : null;

    const revealsAnswers =
      quiz.revealAnswers === "AFTER_EACH_ATTEMPT" ||
      (quiz.revealAnswers === "AFTER_PASS" && passed) ||
      (quiz.revealAnswers === "AFTER_FINAL_ATTEMPT" && attemptsLeft === 0);

    const answerKey = revealsAnswers
      ? gradableQuestions.map((question) => {
          const full = quiz.questions.find((item) => item.id === question.id);
          return {
            questionId: question.id,
            correct: question.correct,
            explanation: full?.explanation ?? null,
          };
        })
      : null;

    return { scorePct, passed, attemptsLeft, nextAttemptAt, answerKey };
  }

  private drawQuestions(quiz: QuizWithQuestions): QuizWithQuestions["questions"] {
    const ordered = quiz.shuffleQuestions ? shuffle(quiz.questions) : quiz.questions;
    if (quiz.questionsPerAttempt === null) return ordered;
    return ordered.slice(0, quiz.questionsPerAttempt);
  }

  /// Gate checks always run server-side — a locked quiz lesson can never be
  /// started even if the frontend wrongly let the learner click through.
  private async assertLessonUnlocked(
    userId: string,
    enrollment: { id: string; courseId: string },
    lessonId: string,
  ): Promise<void> {
    const course = await this.courseRepository.findPublishedByIdWithOutline(enrollment.courseId);
    const modules = course?.publishedVersion?.modules ?? [];
    const allLessonIds = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));
    const progress = await this.lessonProgressRepository.findByUserAndLessonIds(
      userId,
      allLessonIds,
    );
    const completedLessonIds = new Set(
      progress.filter((row) => row.completedAt).map((row) => row.lessonId),
    );

    const { lessonEvaluations } = await this.gateService.evaluateCourse(
      enrollment,
      modules.map((module) => ({
        id: module.id,
        lessons: module.lessons.map((lesson) => ({
          id: lesson.id,
          isRequired: lesson.isRequired,
          type: lesson.type,
          quizId: lesson.quiz?.id ?? null,
        })),
      })),
      completedLessonIds,
    );
    const evaluation = lessonEvaluations.get(lessonId);
    if (evaluation && !evaluation.unlocked) {
      throw new ForbiddenException(evaluation.reasons[0]?.message ?? "This lesson is locked");
    }
  }

  private async notifyQuizPassed(
    userId: string,
    lessonId: string,
    scorePct: number,
  ): Promise<void> {
    const [user, lessonTitle] = await Promise.all([
      this.userAuthRepository.findById(userId),
      this.lessonLookupRepository.findTitleById(lessonId),
    ]);
    if (!user?.phone || !user.whatsappOptedInAt) return;
    await this.sendService.enqueue({
      chatPhone: user.phone,
      module: "notifications",
      kind: "quiz_passed",
      payload: {
        type: "text",
        text: `🎉 You passed "${lessonTitle ?? "the quiz"}" with a score of ${String(scorePct)}%!`,
      },
    });
  }

  private async resolveEnrollment(userId: string, quizId: string) {
    const courseId = await this.quizRepository.findCourseIdForQuiz(quizId);
    if (!courseId) throw new NotFoundException(`Quiz "${quizId}" not found`);
    const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) throw new ForbiddenException("Enroll in this course to take the quiz");
    return enrollment;
  }
}
