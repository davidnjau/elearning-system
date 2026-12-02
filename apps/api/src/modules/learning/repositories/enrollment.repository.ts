import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const enrollmentWithCourseInclude = {
  course: {
    include: {
      category: true,
      publishedVersion: {
        include: {
          modules: {
            orderBy: { position: "asc" },
            include: { lessons: { orderBy: { position: "asc" } } },
          },
        },
      },
    },
  },
} satisfies Prisma.EnrollmentInclude;

export type EnrollmentWithCourse = Prisma.EnrollmentGetPayload<{
  include: typeof enrollmentWithCourseInclude;
}>;

@Injectable()
export class EnrollmentRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByUserAndCourse(userId: string, courseId: string) {
    return this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });
  }

  findById(id: string) {
    return this.prisma.enrollment.findUnique({ where: { id } });
  }

  /// Idempotent — upsert so re-enrolling (e.g. a double click) is a no-op.
  create(userId: string, courseId: string) {
    return this.prisma.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      create: { userId, courseId },
      update: {},
    });
  }

  listByUser(userId: string): Promise<EnrollmentWithCourse[]> {
    return this.prisma.enrollment.findMany({
      where: { userId },
      include: enrollmentWithCourseInclude,
      orderBy: { enrolledAt: "desc" },
    });
  }

  markCertificateIssued(enrollmentId: string) {
    return this.prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { certificateIssuedAt: new Date() },
    });
  }
}
