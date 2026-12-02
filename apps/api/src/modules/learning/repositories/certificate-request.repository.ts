import type { CertificateRequest, Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class CertificateRequestRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEnrollmentId(enrollmentId: string): Promise<CertificateRequest | null> {
    return this.prisma.certificateRequest.findUnique({ where: { enrollmentId } });
  }

  /// Idempotent: creates a PENDING request, or re-opens one back to PENDING
  /// if it was previously REJECTED (learner retrying). An existing
  /// PENDING/APPROVED request is left untouched.
  async upsertPending(
    enrollmentId: string,
    snapshot: Prisma.InputJsonValue,
  ): Promise<CertificateRequest> {
    const existing = await this.findByEnrollmentId(enrollmentId);
    if (!existing) {
      return this.prisma.certificateRequest.create({ data: { enrollmentId, snapshot } });
    }
    if (existing.status === "REJECTED") {
      return this.prisma.certificateRequest.update({
        where: { enrollmentId },
        data: {
          status: "PENDING",
          snapshot,
          requestedAt: new Date(),
          decidedAt: null,
          decidedById: null,
          decisionNote: null,
        },
      });
    }
    return existing;
  }
}
