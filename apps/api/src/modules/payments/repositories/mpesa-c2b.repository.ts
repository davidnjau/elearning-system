import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class MpesaC2bRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Idempotent insert keyed on Safaricom's own TransID — returns null on a
  /// duplicate delivery rather than throwing.
  async createIfNew(data: {
    transId: string;
    shortCode: string;
    amountMinor: number;
    msisdn: string;
    billRefNumber: string;
    transactionTime: Date;
    rawPayload: Prisma.InputJsonValue;
  }) {
    try {
      return await this.prisma.mpesaC2bTransaction.create({ data });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") return null;
      throw error;
    }
  }

  markMatched(id: string, paymentClaimId: string) {
    return this.prisma.mpesaC2bTransaction.update({
      where: { id },
      data: { matchStatus: "MATCHED", matchedPaymentClaimId: paymentClaimId },
    });
  }
}
