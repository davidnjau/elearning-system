import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const ownedByInstructor = (instructorUserId: string) => ({
  OR: [
    { module: { courseVersion: { course: { instructorUserId } } } },
    { lesson: { module: { courseVersion: { course: { instructorUserId } } } } },
  ],
});

export interface UnlockDecisionNotice {
  phone: string | null;
  whatsappOptedIn: boolean;
  learnerName: string;
  courseTitle: string;
  itemTitle: string;
}

export interface CertificateDecisionNotice {
  phone: string | null;
  whatsappOptedIn: boolean;
  learnerName: string;
  courseTitle: string;
}

const unlockRequestNotifyInclude = {
  enrollment: { include: { user: true, course: true } },
  gate: { include: { module: true, lesson: true } },
} as const;

const certificateRequestNotifyInclude = {
  enrollment: { include: { user: true, course: true } },
} as const;

function toUnlockNotice(row: {
  enrollment: {
    user: { phone: string | null; whatsappOptedInAt: Date | null; name: string };
    course: { title: string };
  };
  gate: { module: { title: string } | null; lesson: { title: string } | null };
}): UnlockDecisionNotice {
  return {
    phone: row.enrollment.user.phone,
    whatsappOptedIn: Boolean(row.enrollment.user.whatsappOptedInAt),
    learnerName: row.enrollment.user.name,
    courseTitle: row.enrollment.course.title,
    itemTitle: row.gate.module?.title ?? row.gate.lesson?.title ?? "that item",
  };
}

function toCertificateNotice(row: {
  enrollment: {
    user: { phone: string | null; whatsappOptedInAt: Date | null; name: string };
    course: { title: string };
  };
}): CertificateDecisionNotice {
  return {
    phone: row.enrollment.user.phone,
    whatsappOptedIn: Boolean(row.enrollment.user.whatsappOptedInAt),
    learnerName: row.enrollment.user.name,
    courseTitle: row.enrollment.course.title,
  };
}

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
  ): Promise<UnlockDecisionNotice> {
    const result = await this.prisma.unlockRequest.updateMany({
      where: { id, gate: ownedByInstructor(instructorUserId) },
      data: { status, decidedAt: new Date(), decidedById, decisionNote: note ?? null },
    });
    if (result.count === 0) throw new NotFoundException(`Unlock request "${id}" not found`);

    const row = await this.prisma.unlockRequest.findUniqueOrThrow({
      where: { id },
      include: unlockRequestNotifyInclude,
    });
    return toUnlockNotice(row);
  }

  async approveBulkUnlock(
    ids: string[],
    instructorUserId: string,
    decidedById: string,
  ): Promise<UnlockDecisionNotice[]> {
    const eligible = await this.prisma.unlockRequest.findMany({
      where: { id: { in: ids }, status: "PENDING", gate: ownedByInstructor(instructorUserId) },
      include: unlockRequestNotifyInclude,
    });
    if (eligible.length === 0) return [];

    await this.prisma.unlockRequest.updateMany({
      where: { id: { in: eligible.map((row) => row.id) } },
      data: { status: "APPROVED", decidedAt: new Date(), decidedById },
    });
    return eligible.map(toUnlockNotice);
  }

  async decideCertificateRequest(
    id: string,
    instructorUserId: string,
    status: "APPROVED" | "REJECTED",
    decidedById: string,
    note: string | undefined,
  ): Promise<CertificateDecisionNotice> {
    return this.prisma.$transaction(async (tx) => {
      const result = await tx.certificateRequest.updateMany({
        where: { id, enrollment: { course: { instructorUserId } } },
        data: { status, decidedAt: new Date(), decidedById, decisionNote: note ?? null },
      });
      if (result.count === 0) throw new NotFoundException(`Certificate request "${id}" not found`);

      const request = await tx.certificateRequest.findUniqueOrThrow({
        where: { id },
        include: certificateRequestNotifyInclude,
      });
      if (status === "APPROVED") {
        await tx.enrollment.update({
          where: { id: request.enrollmentId },
          data: { certificateIssuedAt: new Date() },
        });
      }
      return toCertificateNotice(request);
    });
  }

  async approveBulkCertificate(
    ids: string[],
    instructorUserId: string,
    decidedById: string,
  ): Promise<CertificateDecisionNotice[]> {
    return this.prisma.$transaction(async (tx) => {
      const requests = await tx.certificateRequest.findMany({
        where: { id: { in: ids }, status: "PENDING", enrollment: { course: { instructorUserId } } },
        include: certificateRequestNotifyInclude,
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
      return requests.map(toCertificateNotice);
    });
  }
}
