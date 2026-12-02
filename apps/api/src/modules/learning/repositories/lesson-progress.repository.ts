import type { LessonProgress } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class LessonProgressRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByUserAndLessonIds(userId: string, lessonIds: string[]): Promise<LessonProgress[]> {
    if (lessonIds.length === 0) return Promise.resolve([]);
    return this.prisma.lessonProgress.findMany({
      where: { userId, lessonId: { in: lessonIds } },
    });
  }

  markComplete(userId: string, lessonId: string): Promise<LessonProgress> {
    return this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, completedAt: new Date() },
      update: { completedAt: new Date() },
    });
  }

  saveNote(userId: string, lessonId: string, note: string): Promise<LessonProgress> {
    return this.prisma.lessonProgress.upsert({
      where: { userId_lessonId: { userId, lessonId } },
      create: { userId, lessonId, note },
      update: { note },
    });
  }
}
