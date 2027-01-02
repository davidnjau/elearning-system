import type { AdminCoursePriceFilter } from "@centop/contracts";
import type { CourseStatus, Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const adminCourseInclude = {
  instructor: { select: { name: true } },
  _count: { select: { enrollments: true } },
} satisfies Prisma.CourseInclude;

export type AdminCourseRecord = Prisma.CourseGetPayload<{ include: typeof adminCourseInclude }>;

export interface AdminCourseListFilter {
  search?: string;
  status?: CourseStatus;
  priceFilter?: AdminCoursePriceFilter;
}

@Injectable()
export class AdminCourseRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(filter: AdminCourseListFilter): Promise<AdminCourseRecord[]> {
    return this.prisma.course.findMany({
      where: {
        status: filter.status,
        title: filter.search ? { contains: filter.search, mode: "insensitive" } : undefined,
        isFree: filter.priceFilter === "free" ? true : undefined,
      },
      include: adminCourseInclude,
      orderBy: filter.priceFilter === "expensive" ? { priceMinor: "desc" } : { createdAt: "desc" },
    });
  }

  findById(id: string): Promise<AdminCourseRecord | null> {
    return this.prisma.course.findUnique({ where: { id }, include: adminCourseInclude });
  }

  async updateStatus(id: string, status: CourseStatus): Promise<AdminCourseRecord> {
    await this.prisma.course.update({ where: { id }, data: { status } });
    const updated = await this.findById(id);
    if (!updated) throw new Error(`Course ${id} not found after status update`);
    return updated;
  }

  async updateFeatured(id: string, isFeatured: boolean): Promise<AdminCourseRecord> {
    await this.prisma.course.update({ where: { id }, data: { isFeatured } });
    const updated = await this.findById(id);
    if (!updated) throw new Error(`Course ${id} not found after featured update`);
    return updated;
  }
}
