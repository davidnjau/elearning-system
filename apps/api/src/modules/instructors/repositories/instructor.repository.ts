import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const instructorWithCourseCountInclude = {
  user: {
    include: {
      _count: { select: { coursesTaught: { where: { status: "PUBLISHED" } } } },
    },
  },
} satisfies Prisma.InstructorProfileInclude;

export type InstructorProfileWithCourseCount = Prisma.InstructorProfileGetPayload<{
  include: typeof instructorWithCourseCountInclude;
}>;

@Injectable()
export class InstructorRepository {
  constructor(private readonly prisma: PrismaService) {}

  findActiveBySlug(slug: string): Promise<InstructorProfileWithCourseCount | null> {
    return this.prisma.instructorProfile.findFirst({
      where: { slug, status: "ACTIVE" },
      include: instructorWithCourseCountInclude,
    });
  }

  listActive(): Promise<InstructorProfileWithCourseCount[]> {
    return this.prisma.instructorProfile.findMany({
      where: { status: "ACTIVE" },
      include: instructorWithCourseCountInclude,
      orderBy: { createdAt: "asc" },
    });
  }

  listFeatured(limit: number): Promise<InstructorProfileWithCourseCount[]> {
    return this.prisma.instructorProfile.findMany({
      where: { status: "ACTIVE", isFeatured: true },
      include: instructorWithCourseCountInclude,
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }
}
