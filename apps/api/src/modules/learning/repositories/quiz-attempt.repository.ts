import type { Prisma, QuizAttempt } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class QuizAttemptRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Best (highest) submitted score per quiz, for gate evaluation —
  /// QUIZ_PASS checks the learner's BEST score, not the latest attempt.
  async findBestScoresForEnrollment(
    enrollmentId: string,
    quizIds: string[],
  ): Promise<Map<string, number>> {
    if (quizIds.length === 0) return new Map();
    const grouped = await this.prisma.quizAttempt.groupBy({
      by: ["quizId"],
      where: { enrollmentId, quizId: { in: quizIds }, submittedAt: { not: null } },
      _max: { scorePct: true },
    });
    return new Map(grouped.map((row) => [row.quizId, row._max.scorePct ?? 0] as const));
  }

  countByQuizAndEnrollment(quizId: string, enrollmentId: string): Promise<number> {
    return this.prisma.quizAttempt.count({ where: { quizId, enrollmentId } });
  }

  findLatestByQuizAndEnrollment(quizId: string, enrollmentId: string): Promise<QuizAttempt | null> {
    return this.prisma.quizAttempt.findFirst({
      where: { quizId, enrollmentId },
      orderBy: { startedAt: "desc" },
    });
  }

  findById(id: string): Promise<QuizAttempt | null> {
    return this.prisma.quizAttempt.findUnique({ where: { id } });
  }

  create(data: Prisma.QuizAttemptUncheckedCreateInput): Promise<QuizAttempt> {
    return this.prisma.quizAttempt.create({ data });
  }

  update(id: string, data: Prisma.QuizAttemptUncheckedUpdateInput): Promise<QuizAttempt> {
    return this.prisma.quizAttempt.update({ where: { id }, data });
  }
}
