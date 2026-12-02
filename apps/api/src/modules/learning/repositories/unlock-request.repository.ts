import type { UnlockRequest } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface UnlockRequestState {
  status: "PENDING" | "APPROVED" | "REJECTED";
  decisionNote: string | null;
}

@Injectable()
export class UnlockRequestRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByEnrollmentAndGateIds(
    enrollmentId: string,
    gateIds: string[],
  ): Promise<Map<string, UnlockRequestState>> {
    if (gateIds.length === 0) return new Map();
    const rows = await this.prisma.unlockRequest.findMany({
      where: { enrollmentId, gateId: { in: gateIds } },
    });
    return new Map(
      rows.map(
        (row) => [row.gateId, { status: row.status, decisionNote: row.decisionNote }] as const,
      ),
    );
  }

  findByGateAndEnrollment(gateId: string, enrollmentId: string): Promise<UnlockRequest | null> {
    return this.prisma.unlockRequest.findUnique({
      where: { gateId_enrollmentId: { gateId, enrollmentId } },
    });
  }

  create(
    gateId: string,
    enrollmentId: string,
    message: string | undefined,
  ): Promise<UnlockRequest> {
    return this.prisma.unlockRequest.create({
      data: { gateId, enrollmentId, learnerMessage: message ?? null },
    });
  }

  /// "Ask again" after a rejection — resets to PENDING, clears the prior decision.
  reopen(id: string, message: string | undefined): Promise<UnlockRequest> {
    return this.prisma.unlockRequest.update({
      where: { id },
      data: {
        status: "PENDING",
        learnerMessage: message ?? null,
        decidedAt: null,
        decidedById: null,
        decisionNote: null,
      },
    });
  }
}
