import type {
  CertificateTemplate,
  InstructorAffiliationType,
  InstructorStatus,
  Prisma,
} from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";
import { slugify } from "../../studio/domain/slugify.js";

const adminInstructorInclude = {
  user: { include: { _count: { select: { coursesTaught: true } } } },
  partner: true,
  agreements: { where: { effectiveTo: null }, take: 1 },
} satisfies Prisma.InstructorProfileInclude;

const adminInstructorDetailInclude = {
  user: {
    include: {
      coursesTaught: {
        select: { id: true, title: true, certificateTemplateOverride: true, partnerId: true },
      },
    },
  },
  partner: true,
  agreements: { orderBy: { effectiveFrom: "desc" } },
} satisfies Prisma.InstructorProfileInclude;

const instructorSummaryInclude = {
  partner: true,
  agreements: { where: { effectiveTo: null }, take: 1 },
  user: {
    include: {
      coursesTaught: {
        where: { status: "PUBLISHED", deletedAt: null },
        select: {
          priceMinor: true,
          isFree: true,
          _count: { select: { enrollments: true } },
        },
      },
    },
  },
} satisfies Prisma.InstructorProfileInclude;

export type AdminInstructorRecord = Prisma.InstructorProfileGetPayload<{
  include: typeof adminInstructorInclude;
}>;

export type AdminInstructorDetailRecord = Prisma.InstructorProfileGetPayload<{
  include: typeof adminInstructorDetailInclude;
}>;

export type InstructorSummaryRecord = Prisma.InstructorProfileGetPayload<{
  include: typeof instructorSummaryInclude;
}>;

export interface AdminInstructorListFilter {
  status?: InstructorStatus;
  affiliationType?: InstructorAffiliationType;
  partnerId?: string;
  search?: string;
}

export interface CreateInstructorProfileData {
  userId: string;
  status: InstructorStatus;
  affiliationType: InstructorAffiliationType;
  partnerId?: string;
}

@Injectable()
export class AdminInstructorRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(filter: AdminInstructorListFilter): Promise<AdminInstructorRecord[]> {
    return this.prisma.instructorProfile.findMany({
      where: {
        status: filter.status,
        affiliationType: filter.affiliationType,
        partnerId: filter.partnerId,
        user: filter.search
          ? { name: { contains: filter.search, mode: "insensitive" } }
          : undefined,
      },
      include: adminInstructorInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  findByUserId(userId: string): Promise<AdminInstructorRecord | null> {
    return this.prisma.instructorProfile.findUnique({
      where: { userId },
      include: adminInstructorInclude,
    });
  }

  findDetailByUserId(userId: string): Promise<AdminInstructorDetailRecord | null> {
    return this.prisma.instructorProfile.findUnique({
      where: { userId },
      include: adminInstructorDetailInclude,
    });
  }

  findSummaryByUserId(userId: string): Promise<InstructorSummaryRecord | null> {
    return this.prisma.instructorProfile.findUnique({
      where: { userId },
      include: instructorSummaryInclude,
    });
  }

  /// A slug derived from the instructor's name, following the same "a loop
  /// is simpler and plenty fast" pattern as PartnerRepository.uniqueSlug —
  /// the instructor list is small.
  private async uniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    let candidate = base;
    let suffix = 2;
    while (await this.prisma.instructorProfile.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${String(suffix)}`;
      suffix += 1;
    }
    return candidate;
  }

  async createProfile(
    name: string,
    data: CreateInstructorProfileData,
  ): Promise<AdminInstructorRecord> {
    const slug = await this.uniqueSlug(name);
    const profile = await this.prisma.instructorProfile.create({
      data: { ...data, slug },
    });
    const created = await this.findByUserId(profile.userId);
    if (!created) throw new Error(`InstructorProfile ${profile.userId} not found after create`);
    return created;
  }

  async updateStatus(userId: string, status: InstructorStatus): Promise<AdminInstructorRecord> {
    await this.prisma.instructorProfile.update({ where: { userId }, data: { status } });
    const updated = await this.findByUserId(userId);
    if (!updated) throw new Error(`InstructorProfile ${userId} not found after status update`);
    return updated;
  }

  async updateAffiliation(
    userId: string,
    affiliationType: InstructorAffiliationType,
    partnerId: string | null,
  ): Promise<AdminInstructorRecord> {
    await this.prisma.instructorProfile.update({
      where: { userId },
      data: { affiliationType, partnerId, affiliationUpdatedAt: new Date() },
    });
    const updated = await this.findByUserId(userId);
    if (!updated) throw new Error(`InstructorProfile ${userId} not found after affiliation update`);
    return updated;
  }

  setCourseCertificateOverride(
    courseId: string,
    override: CertificateTemplate | null,
    partnerId: string | null,
  ): Promise<{ id: string }> {
    return this.prisma.course.update({
      where: { id: courseId },
      data: { certificateTemplateOverride: override, partnerId },
      select: { id: true },
    });
  }
}
