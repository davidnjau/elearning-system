import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const orderWithDetailInclude = {
  user: { select: { name: true, phone: true, whatsappOptedInAt: true } },
  course: { select: { title: true, slug: true } },
  stkRequests: {
    orderBy: { createdAt: "desc" },
    take: 1,
    include: { callback: true },
  },
} satisfies Prisma.OrderInclude;

export type OrderWithDetail = Prisma.OrderGetPayload<{ include: typeof orderWithDetailInclude }>;

@Injectable()
export class OrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string): Promise<OrderWithDetail | null> {
    return this.prisma.order.findUnique({ where: { id }, include: orderWithDetailInclude });
  }

  /// Most recent PENDING order a learner has on a course, if any — used to
  /// decide whether an STK retry reuses the in-flight purchase intent or a
  /// fresh Order is needed (mirrors PaymentClaim's reuse-unless-decided
  /// convention).
  findLatestPendingForUserAndCourse(
    userId: string,
    courseId: string,
  ): Promise<OrderWithDetail | null> {
    return this.prisma.order.findFirst({
      where: { userId, courseId, status: "PENDING" },
      include: orderWithDetailInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  create(data: {
    userId: string;
    courseId: string;
    amountMinor: number;
    idempotencyKey: string;
  }): Promise<OrderWithDetail> {
    return this.prisma.order.create({ data, include: orderWithDetailInclude });
  }

  markPaid(id: string): Promise<OrderWithDetail> {
    return this.prisma.order.update({
      where: { id },
      data: { status: "PAID" },
      include: orderWithDetailInclude,
    });
  }

  markFailed(id: string): Promise<OrderWithDetail> {
    return this.prisma.order.update({
      where: { id },
      data: { status: "FAILED" },
      include: orderWithDetailInclude,
    });
  }
}
