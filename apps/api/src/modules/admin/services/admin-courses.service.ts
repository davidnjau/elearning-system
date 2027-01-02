import type { AdminCourseSummary, CourseStatus } from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import type {
  AdminCourseListFilter,
  AdminCourseRecord,
} from "../repositories/admin-course.repository.js";
import { AdminCourseRepository } from "../repositories/admin-course.repository.js";

@Injectable()
export class AdminCoursesService {
  constructor(private readonly adminCourseRepository: AdminCourseRepository) {}

  async list(filter: AdminCourseListFilter): Promise<AdminCourseSummary[]> {
    const records = await this.adminCourseRepository.list(filter);
    return records.map(toSummary);
  }

  async updateStatus(id: string, status: CourseStatus): Promise<AdminCourseSummary> {
    const existing = await this.adminCourseRepository.findById(id);
    if (!existing) throw new NotFoundException("Course not found");
    const updated = await this.adminCourseRepository.updateStatus(id, status);
    return toSummary(updated);
  }

  async updateFeatured(id: string, isFeatured: boolean): Promise<AdminCourseSummary> {
    const existing = await this.adminCourseRepository.findById(id);
    if (!existing) throw new NotFoundException("Course not found");
    const updated = await this.adminCourseRepository.updateFeatured(id, isFeatured);
    return toSummary(updated);
  }
}

function toSummary(record: AdminCourseRecord): AdminCourseSummary {
  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    status: record.status,
    isFeatured: record.isFeatured,
    instructorName: record.instructor.name,
    instructorUserId: record.instructorUserId,
    enrollmentCount: record._count.enrollments,
    priceMinor: record.priceMinor,
    isFree: record.isFree,
    createdAt: record.createdAt.toISOString(),
  };
}
