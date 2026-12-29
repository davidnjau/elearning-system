import type { AdminLearnerDetail, AdminLearnerSummary } from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import type {
  AdminLearnerDetailRecord,
  AdminLearnerRecord,
} from "../repositories/admin-learner.repository.js";
import { AdminLearnerRepository } from "../repositories/admin-learner.repository.js";

@Injectable()
export class AdminLearnersService {
  constructor(private readonly adminLearnerRepository: AdminLearnerRepository) {}

  async list(search: string | undefined): Promise<AdminLearnerSummary[]> {
    const records = await this.adminLearnerRepository.list(search);
    return records.map(toSummary);
  }

  async getDetail(id: string): Promise<AdminLearnerDetail> {
    const record = await this.adminLearnerRepository.findDetailById(id);
    if (!record) throw new NotFoundException("Learner not found");
    return {
      ...toSummary(record),
      enrollments: record.enrollments.map((enrollment) => ({
        courseId: enrollment.course.id,
        courseSlug: enrollment.course.slug,
        courseTitle: enrollment.course.title,
        enrolledAt: enrollment.enrolledAt.toISOString(),
      })),
    };
  }

  async updateStatus(id: string, action: "suspend" | "reactivate"): Promise<AdminLearnerSummary> {
    const existing = await this.adminLearnerRepository.findById(id);
    if (!existing) throw new NotFoundException("Learner not found");
    const updated = await this.adminLearnerRepository.setSuspended(id, action === "suspend");
    return toSummary(updated);
  }
}

function toSummary(record: AdminLearnerRecord | AdminLearnerDetailRecord): AdminLearnerSummary {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    country: record.country,
    enrollmentCount: "_count" in record ? record._count.enrollments : record.enrollments.length,
    suspended: record.deletedAt !== null,
    createdAt: record.createdAt.toISOString(),
  };
}
