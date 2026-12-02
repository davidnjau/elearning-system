import type { Gate } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class GateRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByModuleIds(moduleIds: string[]): Promise<Gate[]> {
    if (moduleIds.length === 0) return Promise.resolve([]);
    return this.prisma.gate.findMany({
      where: { moduleId: { in: moduleIds } },
      orderBy: { position: "asc" },
    });
  }

  findByLessonIds(lessonIds: string[]): Promise<Gate[]> {
    if (lessonIds.length === 0) return Promise.resolve([]);
    return this.prisma.gate.findMany({
      where: { lessonId: { in: lessonIds } },
      orderBy: { position: "asc" },
    });
  }

  /// Walks gate -> (module -> courseVersion) OR (lesson -> module ->
  /// courseVersion) to find which course a gate belongs to — needed to
  /// resolve the learner's enrollment before creating an UnlockRequest.
  async findCourseIdForGate(gateId: string): Promise<string | null> {
    const gate = await this.prisma.gate.findUnique({
      where: { id: gateId },
      select: {
        module: { select: { courseVersion: { select: { courseId: true } } } },
        lesson: {
          select: { module: { select: { courseVersion: { select: { courseId: true } } } } },
        },
      },
    });
    if (!gate) return null;
    return (
      gate.module?.courseVersion.courseId ?? gate.lesson?.module.courseVersion.courseId ?? null
    );
  }
}
