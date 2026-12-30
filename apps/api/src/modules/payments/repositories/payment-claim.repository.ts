import { randomBytes } from "node:crypto";

import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const claimWithDetailInclude = {
  user: { select: { name: true, phone: true, whatsappOptedInAt: true } },
  course: { select: { title: true, slug: true } },
} satisfies Prisma.PaymentClaimInclude;

export type PaymentClaimWithDetail = Prisma.PaymentClaimGetPayload<{
  include: typeof claimWithDetailInclude;
}>;

@Injectable()
export class PaymentClaimRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Most recent claim a learner has on a course, regardless of status —
  /// the caller decides whether to reuse it or start a fresh one.
  findLatestForUserAndCourse(
    userId: string,
    courseId: string,
  ): Promise<PaymentClaimWithDetail | null> {
    return this.prisma.paymentClaim.findFirst({
      where: { userId, courseId },
      include: claimWithDetailInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  findById(id: string): Promise<PaymentClaimWithDetail | null> {
    return this.prisma.paymentClaim.findUnique({
      where: { id },
      include: claimWithDetailInclude,
    });
  }

  async create(data: {
    userId: string;
    courseId: string;
    amountMinor: number;
  }): Promise<PaymentClaimWithDetail> {
    const accountNumber = await this.uniqueAccountNumber();
    return this.prisma.paymentClaim.create({
      data: { ...data, accountNumber },
      include: claimWithDetailInclude,
    });
  }

  async submitReference(id: string, mpesaReference: string): Promise<PaymentClaimWithDetail> {
    return this.prisma.paymentClaim.update({
      where: { id },
      data: { mpesaReference, submittedAt: new Date() },
      include: claimWithDetailInclude,
    });
  }

  findPendingForAdmin(): Promise<PaymentClaimWithDetail[]> {
    return this.prisma.paymentClaim.findMany({
      where: { status: "PENDING" },
      include: claimWithDetailInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  countPendingWithReference(): Promise<number> {
    return this.prisma.paymentClaim.count({
      where: { status: "PENDING", mpesaReference: { not: null } },
    });
  }

  async decide(
    id: string,
    status: "APPROVED" | "REJECTED",
    decidedById: string,
    note: string | undefined,
  ): Promise<PaymentClaimWithDetail> {
    return this.prisma.paymentClaim.update({
      where: { id },
      data: { status, decidedAt: new Date(), decidedById, decisionNote: note ?? null },
      include: claimWithDetailInclude,
    });
  }

  /// Short, paybill-typeable code — same 8-hex-char convention as the
  /// WhatsApp link token, globally unique so an admin can match an incoming
  /// M-Pesa account-number entry back to exactly one claim.
  private async uniqueAccountNumber(): Promise<string> {
    for (;;) {
      const candidate = randomBytes(4).toString("hex").toUpperCase();
      const existing = await this.prisma.paymentClaim.findUnique({
        where: { accountNumber: candidate },
        select: { id: true },
      });
      if (!existing) return candidate;
    }
  }
}
