import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class LessonLookupRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Walks lesson -> module -> courseVersion -> course to find which course
  /// a lesson belongs to (needed to check enrollment before recording
  /// progress against it).
  async findCourseIdForLesson(lessonId: string): Promise<string | null> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { module: { select: { courseVersion: { select: { courseId: true } } } } },
    });
    return lesson?.module.courseVersion.courseId ?? null;
  }

  async findTitleById(lessonId: string): Promise<string | null> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { title: true },
    });
    return lesson?.title ?? null;
  }
}
