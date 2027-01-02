import type { PartnershipApplicationStatus } from "@centop/contracts";
import type { PartnershipApplication, Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface CreatePartnershipApplicationData {
  applicantType: Prisma.PartnershipApplicationCreateInput["applicantType"];
  fullName: string;
  email?: string;
  phone?: string;
  location: string;
  linkedinOrWebsite?: string;
  background: string;
  organisationName?: string;
  expertiseAreas: string;
  experienceExamples: string;
  timeCommitment: string;
  motivation: string;
  additionalInfo?: string;
}

@Injectable()
export class PartnershipApplicationRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreatePartnershipApplicationData): Promise<PartnershipApplication> {
    return this.prisma.partnershipApplication.create({ data });
  }

  findById(id: string): Promise<PartnershipApplication | null> {
    return this.prisma.partnershipApplication.findUnique({ where: { id } });
  }

  /// PENDING sorts oldest-first (first in, first reviewed); APPROVED/REJECTED
  /// sort by decision time, newest-first — same convention as
  /// PaymentClaimRepository.findForAdmin.
  list(filter: {
    status: PartnershipApplicationStatus;
    search?: string;
  }): Promise<PartnershipApplication[]> {
    return this.prisma.partnershipApplication.findMany({
      where: {
        status: filter.status,
        OR: filter.search
          ? [
              { fullName: { contains: filter.search, mode: "insensitive" } },
              { organisationName: { contains: filter.search, mode: "insensitive" } },
            ]
          : undefined,
      },
      orderBy: filter.status === "PENDING" ? { createdAt: "asc" } : { decidedAt: "desc" },
    });
  }

  async decide(
    id: string,
    status: "APPROVED" | "REJECTED",
    decidedById: string,
    note: string | undefined,
  ): Promise<PartnershipApplication> {
    return this.prisma.partnershipApplication.update({
      where: { id },
      data: { status, decidedAt: new Date(), decidedById, decisionNote: note ?? null },
    });
  }
}
