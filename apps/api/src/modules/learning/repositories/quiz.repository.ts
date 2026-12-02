import type { Question, Quiz } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export type QuizWithQuestions = Quiz & { questions: Question[] };

@Injectable()
export class QuizRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(quizId: string): Promise<QuizWithQuestions | null> {
    return this.prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: { orderBy: { position: "asc" } } },
    });
  }

  async findPassMarksByIds(quizIds: string[]): Promise<Map<string, number>> {
    if (quizIds.length === 0) return new Map();
    const rows = await this.prisma.quiz.findMany({
      where: { id: { in: quizIds } },
      select: { id: true, passMarkPct: true },
    });
    return new Map(rows.map((row) => [row.id, row.passMarkPct] as const));
  }

  /// Walks quiz -> lesson -> module -> courseVersion to find which course a
  /// quiz belongs to — needed to resolve the learner's enrollment before
  /// starting/submitting an attempt.
  async findCourseIdForQuiz(quizId: string): Promise<string | null> {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id: quizId },
      select: {
        lesson: {
          select: { module: { select: { courseVersion: { select: { courseId: true } } } } },
        },
      },
    });
    return quiz?.lesson.module.courseVersion.courseId ?? null;
  }
}
