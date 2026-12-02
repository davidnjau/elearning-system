import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const ownedByInstructor = (instructorUserId: string) => ({
  OR: [
    { module: { courseVersion: { course: { instructorUserId } } } },
    { lesson: { module: { courseVersion: { course: { instructorUserId } } } } },
  ],
});

@Injectable()
export class ApprovalsRepository {
  constructor(private readonly prisma: PrismaService) {}

  findUnlockRequestsForInstructor(instructorUserId: string) {
    return this.prisma.unlockRequest.findMany({
      where: { gate: ownedByInstructor(instructorUserId) },
      include: {
        enrollment: { include: { user: true, course: true } },
        gate: {
          include: {
            module: true,
            lesson: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  findCertificateRequestsForInstructor(instructorUserId: string) {
    return this.prisma.certificateRequest.findMany({
      where: { enrollment: { course: { instructorUserId } } },
      include: { enrollment: { include: { user: true, course: true } } },
      orderBy: { requestedAt: "desc" },
    });
  }

  async decideUnlockRequest(
    id: string,
    instructorUserId: string,
    status: "APPROVED" | "REJECTED",
    decidedById: string,
    note: string | undefined,
  ): Promise<void> {
    const result = await this.prisma.unlockRequest.updateMany({
      where: { id, gate: ownedByInstructor(instructorUserId) },
      data: { status, decidedAt: new Date(), decidedById, decisionNote: note ?? null },
    });
    if (result.count === 0) throw new NotFoundException(`Unlock request "${id}" not found`);
  }

  async approveBulkUnlock(
    ids: string[],
    instructorUserId: string,
    decidedById: string,
  ): Promise<number> {
    const result = await this.prisma.unlockRequest.updateMany({
      where: { id: { in: ids }, status: "PENDING", gate: ownedByInstructor(instructorUserId) },
      data: { status: "APPROVED", decidedAt: new Date(), decidedById },
    });
    return result.count;
  }

  async decideCertificateRequest(
    id: string,
    instructorUserId: string,
    status: "APPROVED" | "REJECTED",
    decidedById: string,
    note: string | undefined,
  ): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const result = await tx.certificateRequest.updateMany({
        where: { id, enrollment: { course: { instructorUserId } } },
        data: { status, decidedAt: new Date(), decidedById, decisionNote: note ?? null },
      });
      if (result.count === 0) throw new NotFoundException(`Certificate request "${id}" not found`);
      if (status === "APPROVED") {
        const request = await tx.certificateRequest.findUniqueOrThrow({ where: { id } });
        await tx.enrollment.update({
          where: { id: request.enrollmentId },
          data: { certificateIssuedAt: new Date() },
        });
      }
    });
  }

  async approveBulkCertificate(
    ids: string[],
    instructorUserId: string,
    decidedById: string,
  ): Promise<number> {
    return this.prisma.$transaction(async (tx) => {
      const requests = await tx.certificateRequest.findMany({
        where: { id: { in: ids }, status: "PENDING", enrollment: { course: { instructorUserId } } },
      });
      for (const request of requests) {
        await tx.certificateRequest.update({
          where: { id: request.id },
          data: { status: "APPROVED", decidedAt: new Date(), decidedById },
        });
        await tx.enrollment.update({
          where: { id: request.enrollmentId },
          data: { certificateIssuedAt: new Date() },
        });
      }
      return requests.length;
    });
  }
}
