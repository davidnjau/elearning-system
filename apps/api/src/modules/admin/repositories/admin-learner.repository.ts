import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const adminLearnerInclude = {
  _count: { select: { enrollments: true } },
} satisfies Prisma.UserInclude;

const adminLearnerDetailInclude = {
  enrollments: {
    include: {
      course: { select: { id: true, slug: true, title: true, priceMinor: true } },
    },
    orderBy: { enrolledAt: "desc" },
  },
} satisfies Prisma.UserInclude;

export type AdminLearnerRecord = Prisma.UserGetPayload<{ include: typeof adminLearnerInclude }>;
export type AdminLearnerDetailRecord = Prisma.UserGetPayload<{
  include: typeof adminLearnerDetailInclude;
}>;

@Injectable()
export class AdminLearnerRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Learners are plain Users with a LEARNER role — no InstructorProfile,
  /// so "all learners" is every user holding that role, same join shape as
  /// AdminInstructorRepository.list() but keyed off UserRole instead.
  list(search: string | undefined): Promise<AdminLearnerRecord[]> {
    return this.prisma.user.findMany({
      where: {
        roles: { some: { role: "LEARNER" } },
        name: search ? { contains: search, mode: "insensitive" } : undefined,
      },
      include: adminLearnerInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  findById(id: string): Promise<AdminLearnerRecord | null> {
    return this.prisma.user.findUnique({ where: { id }, include: adminLearnerInclude });
  }

  findDetailById(id: string): Promise<AdminLearnerDetailRecord | null> {
    return this.prisma.user.findUnique({ where: { id }, include: adminLearnerDetailInclude });
  }

  /// Suspending also kills every active session — otherwise a suspended
  /// learner could keep using an already-issued token until it expires.
  async setSuspended(id: string, suspended: boolean): Promise<AdminLearnerRecord> {
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: suspended ? new Date() : null },
    });
    if (suspended) {
      await this.prisma.session.deleteMany({ where: { userId: id } });
    }
    const updated = await this.findById(id);
    if (!updated) throw new Error(`User ${id} not found after suspend/reactivate`);
    return updated;
  }
}
