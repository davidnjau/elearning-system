import type { AdminLearnerDetail, AdminLearnerSummary } from "@centop/contracts";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { normalizePhone } from "../../whatsapp/domain/phone.js";
import type {
  AdminLearnerDetailRecord,
  AdminLearnerListFilter,
  AdminLearnerRecord,
} from "../repositories/admin-learner.repository.js";
import { AdminLearnerRepository } from "../repositories/admin-learner.repository.js";

@Injectable()
export class AdminLearnersService {
  constructor(
    private readonly adminLearnerRepository: AdminLearnerRepository,
    private readonly userAuthRepository: UserAuthRepository,
  ) {}

  async list(filter: AdminLearnerListFilter): Promise<AdminLearnerSummary[]> {
    const records = await this.adminLearnerRepository.list(filter);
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
        priceKsh: Math.round(enrollment.course.priceMinor / 100),
      })),
    };
  }

  async updateStatus(id: string, action: "suspend" | "reactivate"): Promise<AdminLearnerSummary> {
    const existing = await this.adminLearnerRepository.findById(id);
    if (!existing) throw new NotFoundException("Learner not found");
    const updated = await this.adminLearnerRepository.setSuspended(id, action === "suspend");
    return toSummary(updated);
  }

  async updateDetails(
    id: string,
    input: { name?: string; email?: string; phone?: string | null },
  ): Promise<AdminLearnerSummary> {
    const existing = await this.adminLearnerRepository.findById(id);
    if (!existing) throw new NotFoundException("Learner not found");

    let normalizedPhone: string | null | undefined;
    if (input.phone === null) {
      normalizedPhone = null;
    } else if (input.phone) {
      normalizedPhone = normalizePhone(input.phone) ?? undefined;
      if (!normalizedPhone) throw new BadRequestException("Enter a valid phone number.");
    }
    if (input.email) {
      const emailOwner = await this.userAuthRepository.findByEmail(input.email);
      if (emailOwner && emailOwner.id !== id) {
        throw new BadRequestException("Another account already uses this email.");
      }
    }
    if (normalizedPhone) {
      const phoneOwner = await this.userAuthRepository.findByPhone(normalizedPhone);
      if (phoneOwner && phoneOwner.id !== id) {
        throw new BadRequestException("Another account already uses this phone number.");
      }
    }

    await this.userAuthRepository.updateProfile(id, {
      name: input.name,
      email: input.email,
      phone: normalizedPhone,
    });
    const updated = await this.adminLearnerRepository.findById(id);
    if (!updated) throw new NotFoundException("Learner not found");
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
