import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Idempotent insert keyed on providerRef (Safaricom's own dedupe key) —
  /// returns null on a duplicate rather than throwing, so a redelivered
  /// callback/confirmation can never create two Payment rows for the same
  /// real-world transaction.
  async createIfNew(data: {
    orderId?: string;
    paymentClaimId?: string;
    provider: "MPESA_STK" | "MPESA_C2B";
    providerRef: string;
    amountMinor: number;
    phoneHash: string | null;
    rawPayload: Prisma.InputJsonValue;
    receivedAt: Date;
  }) {
    try {
      return await this.prisma.payment.create({ data });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") return null;
      throw error;
    }
  }
}
