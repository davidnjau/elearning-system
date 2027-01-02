import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class MpesaStkRepository {
  constructor(private readonly prisma: PrismaService) {}

  createRequest(data: {
    orderId: string;
    phoneHash: string;
    amountMinor: number;
    requestPayload: Prisma.InputJsonValue;
  }) {
    return this.prisma.mpesaStkRequest.create({ data });
  }

  recordResponse(
    id: string,
    data: {
      merchantRequestId: string | null;
      checkoutRequestId: string | null;
      responsePayload: Prisma.InputJsonValue;
      responseCode: string | null;
    },
  ) {
    return this.prisma.mpesaStkRequest.update({ where: { id }, data });
  }

  findRequestByCheckoutRequestId(checkoutRequestId: string) {
    return this.prisma.mpesaStkRequest.findUnique({
      where: { checkoutRequestId },
      include: { order: { include: { user: true, course: true } } },
    });
  }

  /// Idempotent insert — Safaricom can redeliver the same callback. Returns
  /// null (instead of throwing) on a duplicate checkoutRequestId so the
  /// caller can no-op rather than double-process.
  async createCallbackIfNew(data: {
    stkRequestId: string | null;
    checkoutRequestId: string;
    merchantRequestId: string | null;
    resultCode: number;
    resultDesc: string;
    rawPayload: Prisma.InputJsonValue;
  }) {
    try {
      return await this.prisma.mpesaStkCallback.create({ data });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") return null;
      throw error;
    }
  }

  markCallbackProcessed(id: string) {
    return this.prisma.mpesaStkCallback.update({
      where: { id },
      data: { processedAt: new Date() },
    });
  }
}
