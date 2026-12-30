import type {
  AdminInstructorDetail,
  AdminInstructorSummary,
  InstructorAccountSummary,
  InstructorAffiliationType,
  InstructorAgreement as InstructorAgreementDto,
  PayoutFrequency,
} from "@centop/contracts";
import type { InstructorAgreement as InstructorAgreementRecord } from "@centop/db";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { normalizePhone } from "../../whatsapp/domain/phone.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { validateNewAgreement } from "../domain/agreement-validation.domain.js";
import { resolveCertificateTemplate } from "../domain/certificate-template.domain.js";
import type {
  AdminInstructorListFilter,
  AdminInstructorRecord,
  InstructorSummaryRecord,
} from "../repositories/admin-instructor.repository.js";
import { AdminInstructorRepository } from "../repositories/admin-instructor.repository.js";
import { InstructorAgreementRepository } from "../repositories/instructor-agreement.repository.js";
import { PartnerRepository } from "../repositories/partner.repository.js";

export interface PromoteInstructorInput {
  userId: string;
  commissionBps: number;
  frequency: PayoutFrequency;
  affiliationType: InstructorAffiliationType;
  partnerId?: string;
  note?: string;
}

export interface CreateAgreementInput {
  commissionBps: number;
  frequency: PayoutFrequency;
  effectiveFrom: Date;
  note?: string;
}

@Injectable()
export class AdminInstructorsService {
  constructor(
    private readonly adminInstructorRepository: AdminInstructorRepository,
    private readonly agreementRepository: InstructorAgreementRepository,
    private readonly partnerRepository: PartnerRepository,
    private readonly userAuthRepository: UserAuthRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async list(filter: AdminInstructorListFilter): Promise<AdminInstructorSummary[]> {
    const records = await this.adminInstructorRepository.list(filter);
    return records.map(toSummary);
  }

  async getDetail(userId: string): Promise<AdminInstructorDetail> {
    const record = await this.adminInstructorRepository.findDetailByUserId(userId);
    if (!record) throw new NotFoundException("Instructor not found");

    const currentAgreement = record.agreements.find((agreement) => agreement.effectiveTo === null);
    if (!currentAgreement) {
      throw new Error(`Instructor ${userId} has no open-ended agreement — invariant violated`);
    }

    return {
      userId: record.userId,
      name: record.user.name,
      avatarUrl: record.user.avatarUrl,
      status: record.status,
      affiliationType: record.affiliationType,
      partnerName: record.partner?.name ?? null,
      partnerId: record.partnerId,
      email: record.user.email,
      phone: record.user.phone,
      commissionBps: currentAgreement.commissionBps,
      frequency: currentAgreement.payoutFrequency,
      courseCount: record.user.coursesTaught.length,
      currentAgreement: toAgreementDto(currentAgreement),
      agreementHistory: record.agreements.map(toAgreementDto),
      courses: record.user.coursesTaught.map((course) => {
        const resolved = resolveCertificateTemplate(
          {
            certificateTemplateOverride: course.certificateTemplateOverride,
            partnerId: course.partnerId,
          },
          { affiliationType: record.affiliationType, partnerId: record.partnerId },
        );
        return {
          id: course.id,
          title: course.title,
          certificateTemplate: resolved.template,
          certificateTemplateOverride: course.certificateTemplateOverride,
        };
      }),
    };
  }

  async promoteExistingUser(
    adminUserId: string,
    input: PromoteInstructorInput,
  ): Promise<AdminInstructorSummary> {
    await this.assertAffiliationValid(input.affiliationType, input.partnerId);

    const user = await this.userAuthRepository.findById(input.userId);
    if (!user) throw new NotFoundException("User not found");

    const existingProfile = await this.adminInstructorRepository.findByUserId(input.userId);
    if (existingProfile) {
      throw new BadRequestException("This user is already an instructor");
    }

    await this.userAuthRepository.addRole(input.userId, "INSTRUCTOR");
    await this.adminInstructorRepository.createProfile(user.name, {
      userId: input.userId,
      status: "ACTIVE",
      affiliationType: input.affiliationType,
      partnerId: input.partnerId,
    });
    await this.agreementRepository.createAndCloseExisting({
      instructorId: input.userId,
      commissionBps: input.commissionBps,
      payoutFrequency: input.frequency,
      effectiveFrom: new Date(),
      createdById: adminUserId,
      note: input.note,
    });

    if (input.affiliationType === "PARTNER" && input.partnerId) {
      await this.notifyPartnerRosterChange(input.partnerId, user.name, "added");
    }

    const created = await this.adminInstructorRepository.findByUserId(input.userId);
    if (!created) throw new Error(`InstructorProfile ${input.userId} not found after promotion`);
    return toSummary(created);
  }

  async updateStatus(
    userId: string,
    action: "suspend" | "reactivate" | "offboard",
  ): Promise<AdminInstructorSummary> {
    await this.requireProfile(userId);
    const status = { suspend: "SUSPENDED", reactivate: "ACTIVE", offboard: "OFFBOARDED" } as const;
    const updated = await this.adminInstructorRepository.updateStatus(userId, status[action]);
    return toSummary(updated);
  }

  async updateDetails(
    userId: string,
    input: { name?: string; email?: string; phone?: string | null; avatarUrl?: string },
  ): Promise<AdminInstructorSummary> {
    await this.requireProfile(userId);

    let normalizedPhone: string | null | undefined;
    if (input.phone === null) {
      normalizedPhone = null;
    } else if (input.phone) {
      normalizedPhone = normalizePhone(input.phone) ?? undefined;
      if (!normalizedPhone) throw new BadRequestException("Enter a valid phone number.");
    }
    if (input.email) {
      const existing = await this.userAuthRepository.findByEmail(input.email);
      if (existing && existing.id !== userId) {
        throw new BadRequestException("Another account already uses this email.");
      }
    }
    if (normalizedPhone) {
      const existing = await this.userAuthRepository.findByPhone(normalizedPhone);
      if (existing && existing.id !== userId) {
        throw new BadRequestException("Another account already uses this phone number.");
      }
    }

    await this.userAuthRepository.updateProfile(userId, {
      name: input.name,
      email: input.email,
      phone: normalizedPhone,
      avatarUrl: input.avatarUrl,
    });
    const profile = await this.adminInstructorRepository.findByUserId(userId);
    if (!profile) throw new NotFoundException("Instructor not found");
    return toSummary(profile);
  }

  async updateAffiliation(
    userId: string,
    affiliationType: InstructorAffiliationType,
    partnerId: string | undefined,
  ): Promise<AdminInstructorSummary> {
    const before = await this.requireProfile(userId);
    await this.assertAffiliationValid(affiliationType, partnerId);
    const updated = await this.adminInstructorRepository.updateAffiliation(
      userId,
      affiliationType,
      partnerId ?? null,
    );

    const nextPartnerId = partnerId ?? null;
    if (before.partnerId !== nextPartnerId) {
      if (before.partnerId) {
        await this.notifyPartnerRosterChange(before.partnerId, before.user.name, "removed");
      }
      if (nextPartnerId) {
        await this.notifyPartnerRosterChange(nextPartnerId, before.user.name, "added");
      }
    }

    return toSummary(updated);
  }

  private async notifyPartnerRosterChange(
    partnerId: string,
    instructorName: string,
    change: "added" | "removed",
  ): Promise<void> {
    const partner = await this.partnerRepository.findById(partnerId);
    if (!partner?.contactPhone) return;
    const text =
      change === "added"
        ? `👋 ${instructorName} has joined ${partner.name}'s instructor roster on CENTOP Academy.`
        : `👋 ${instructorName} is no longer listed under ${partner.name}'s instructor roster on CENTOP Academy.`;
    await this.sendService.enqueue({
      chatPhone: partner.contactPhone,
      module: "notifications",
      kind: change === "added" ? "partner_instructor_added" : "partner_instructor_removed",
      payload: { type: "text", text },
    });
  }

  async createAgreement(
    userId: string,
    adminUserId: string,
    input: CreateAgreementInput,
  ): Promise<InstructorAgreementDto> {
    await this.requireProfile(userId);
    const history = await this.agreementRepository.findHistory(userId);
    const validation = validateNewAgreement(
      history.map((agreement) => ({
        effectiveFrom: agreement.effectiveFrom,
        effectiveTo: agreement.effectiveTo,
      })),
      { effectiveFrom: input.effectiveFrom },
      new Date(),
    );
    if (!validation.ok) throw new BadRequestException(validation.reason);

    const created = await this.agreementRepository.createAndCloseExisting({
      instructorId: userId,
      commissionBps: input.commissionBps,
      payoutFrequency: input.frequency,
      effectiveFrom: input.effectiveFrom,
      createdById: adminUserId,
      note: input.note,
    });
    return toAgreementDto(created);
  }

  async getAgreementHistory(userId: string): Promise<InstructorAgreementDto[]> {
    await this.requireProfile(userId);
    const history = await this.agreementRepository.findHistory(userId);
    return history.map(toAgreementDto);
  }

  async getMyAgreement(
    userId: string,
  ): Promise<{ current: InstructorAgreementDto | null; upcoming: InstructorAgreementDto | null }> {
    const current = await this.agreementRepository.findOpenEnded(userId);
    const upcoming = await this.agreementRepository.findUpcoming(userId, new Date());
    return {
      current: current ? toAgreementDto(current) : null,
      upcoming: upcoming ? toAgreementDto(upcoming) : null,
    };
  }

  /// An instructor isn't "learning" — their own My Profile summary is
  /// teaching-shaped (courses/enrolments/earnings) instead of the learner
  /// dashboard's completion stats.
  async getMySummary(userId: string): Promise<InstructorAccountSummary> {
    const profile = await this.adminInstructorRepository.findSummaryByUserId(userId);
    if (!profile) throw new NotFoundException("Instructor profile not found");

    const commissionBps = profile.agreements[0]?.commissionBps ?? null;
    let enrollmentCount = 0;
    let grossMinor = 0;
    for (const course of profile.user.coursesTaught) {
      enrollmentCount += course._count.enrollments;
      if (!course.isFree) {
        grossMinor += course.priceMinor * course._count.enrollments;
      }
    }
    const netMinor = commissionBps == null ? 0 : Math.round((grossMinor * commissionBps) / 10000);

    return {
      courseCount: profile.user.coursesTaught.length,
      enrollmentCount,
      affiliationLabel: instructorAffiliationLabel(profile),
      partnerName: profile.partner?.name ?? null,
      grossKsh: Math.round(grossMinor / 100),
      netKsh: Math.round(netMinor / 100),
      isEstimate: true,
    };
  }

  private async requireProfile(userId: string): Promise<AdminInstructorRecord> {
    const profile = await this.adminInstructorRepository.findByUserId(userId);
    if (!profile) throw new NotFoundException("Instructor not found");
    return profile;
  }

  private async assertAffiliationValid(
    affiliationType: InstructorAffiliationType,
    partnerId: string | undefined,
  ): Promise<void> {
    if (affiliationType === "PARTNER") {
      if (!partnerId)
        throw new BadRequestException("partnerId is required for PARTNER affiliation");
      const partner = await this.partnerRepository.findById(partnerId);
      if (!partner) throw new NotFoundException("Partner not found");
    } else if (partnerId) {
      throw new BadRequestException("partnerId must be omitted unless affiliationType is PARTNER");
    }
  }
}

function instructorAffiliationLabel(profile: InstructorSummaryRecord): string {
  if (profile.affiliationType === "PARTNER") return profile.partner?.name ?? "Partner";
  if (profile.affiliationType === "CENTAFRIQUE") return "Centafrique in-house";
  return "Individual";
}

function toSummary(record: AdminInstructorRecord): AdminInstructorSummary {
  const currentAgreement = record.agreements[0];
  if (!currentAgreement) {
    throw new Error(`Instructor ${record.userId} has no open-ended agreement — invariant violated`);
  }
  return {
    userId: record.userId,
    name: record.user.name,
    avatarUrl: record.user.avatarUrl,
    status: record.status,
    affiliationType: record.affiliationType,
    partnerName: record.partner?.name ?? null,
    commissionBps: currentAgreement.commissionBps,
    frequency: currentAgreement.payoutFrequency,
    courseCount: record.user._count.coursesTaught,
  };
}

function toAgreementDto(agreement: InstructorAgreementRecord): InstructorAgreementDto {
  return {
    id: agreement.id,
    instructorId: agreement.instructorId,
    commissionBps: agreement.commissionBps,
    payoutFrequency: agreement.payoutFrequency,
    effectiveFrom: agreement.effectiveFrom.toISOString(),
    effectiveTo: agreement.effectiveTo?.toISOString() ?? null,
    note: agreement.note,
    createdAt: agreement.createdAt.toISOString(),
  };
}
