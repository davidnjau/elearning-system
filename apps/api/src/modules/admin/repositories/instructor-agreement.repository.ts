import type { InstructorAgreement, PayoutFrequency, Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface NewAgreementData {
  instructorId: string;
  commissionBps: number;
  payoutFrequency: PayoutFrequency;
  effectiveFrom: Date;
  createdById: string;
  note?: string;
}

@Injectable()
export class InstructorAgreementRepository {
  constructor(private readonly prisma: PrismaService) {}

  findOpenEnded(instructorId: string): Promise<InstructorAgreement | null> {
    return this.prisma.instructorAgreement.findFirst({
      where: { instructorId, effectiveTo: null },
    });
  }

  findUpcoming(instructorId: string, now: Date): Promise<InstructorAgreement | null> {
    return this.prisma.instructorAgreement.findFirst({
      where: { instructorId, effectiveFrom: { gt: now } },
      orderBy: { effectiveFrom: "asc" },
    });
  }

  findHistory(instructorId: string): Promise<InstructorAgreement[]> {
    return this.prisma.instructorAgreement.findMany({
      where: { instructorId },
      orderBy: { effectiveFrom: "desc" },
    });
  }

  /// Closes the instructor's current open-ended agreement (if any) at the
  /// new row's effectiveFrom and inserts the new one, atomically — what
  /// makes "exactly one open-ended agreement per instructor" an invariant
  /// rather than a race. Validation of the candidate's effectiveFrom against
  /// history happens in the caller via agreement-validation.domain.ts.
  async createAndCloseExisting(data: NewAgreementData): Promise<InstructorAgreement> {
    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const current = await tx.instructorAgreement.findFirst({
        where: { instructorId: data.instructorId, effectiveTo: null },
      });
      if (current) {
        await tx.instructorAgreement.update({
          where: { id: current.id },
          data: { effectiveTo: data.effectiveFrom },
        });
      }
      return tx.instructorAgreement.create({ data });
    });
  }
}
