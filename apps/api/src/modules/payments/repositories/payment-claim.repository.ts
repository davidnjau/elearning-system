import { randomBytes } from "node:crypto";

import type { PaymentClaimStatus } from "@centop/contracts";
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

  /// The match key for an incoming M-Pesa C2B confirmation's billRefNumber —
  /// same accountNumber shown to the learner as the paybill "account number"
  /// field, whether they type it in by hand or it came from a C2B deposit.
  findByAccountNumber(accountNumber: string): Promise<PaymentClaimWithDetail | null> {
    return this.prisma.paymentClaim.findUnique({
      where: { accountNumber },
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

  /// Status-tabbed admin list — PENDING sorts newest-first (what still
  /// needs attention), APPROVED/REJECTED sort by decision time (most
  /// recently resolved first), matching how each tab is actually scanned.
  findForAdmin(filter: {
    status: PaymentClaimStatus;
    search?: string;
  }): Promise<PaymentClaimWithDetail[]> {
    return this.prisma.paymentClaim.findMany({
      where: {
        status: filter.status,
        mpesaReference: filter.search
          ? { contains: filter.search, mode: "insensitive" }
          : undefined,
      },
      include: claimWithDetailInclude,
      orderBy: filter.status === "PENDING" ? { createdAt: "desc" } : { decidedAt: "desc" },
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

  /// decidedById stays null by design — distinguishes a system-matched C2B
  /// confirmation from a human admin's decide() call in the audit trail.
  async autoApprove(id: string, note: string): Promise<PaymentClaimWithDetail> {
    return this.prisma.paymentClaim.update({
      where: { id },
      data: { status: "APPROVED", decidedAt: new Date(), decisionNote: note },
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
