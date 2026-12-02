import type { ApprovalsInboxResponse } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { ApprovalsRepository } from "../repositories/approvals.repository.js";

@Injectable()
export class ApprovalsInboxService {
  constructor(private readonly approvalsRepository: ApprovalsRepository) {}

  async list(instructorUserId: string): Promise<ApprovalsInboxResponse> {
    const [unlockRows, certificateRows] = await Promise.all([
      this.approvalsRepository.findUnlockRequestsForInstructor(instructorUserId),
      this.approvalsRepository.findCertificateRequestsForInstructor(instructorUserId),
    ]);

    const unlockRequests = unlockRows.map((row) => ({
      id: row.id,
      gateId: row.gateId,
      status: row.status,
      learnerMessage: row.learnerMessage,
      decidedAt: row.decidedAt?.toISOString() ?? null,
      decisionNote: row.decisionNote,
      createdAt: row.createdAt.toISOString(),
      learnerName: row.enrollment.user.name,
      courseTitle: row.enrollment.course.title,
      itemTitle: row.gate.module?.title ?? row.gate.lesson?.title ?? "Unknown item",
    }));

    const certificateRequests = certificateRows.map((row) => {
      const snapshot = row.snapshot as {
        completedAt: string;
        quizScores: { quizTitle: string; bestScorePct: number }[];
        notes: string[];
      };
      return {
        id: row.id,
        enrollmentId: row.enrollmentId,
        status: row.status,
        requestedAt: row.requestedAt.toISOString(),
        decidedAt: row.decidedAt?.toISOString() ?? null,
        decisionNote: row.decisionNote,
        learnerName: row.enrollment.user.name,
        courseTitle: row.enrollment.course.title,
        snapshot,
      };
    });

    return {
      unlockRequests,
      certificateRequests,
      unlockPendingCount: unlockRequests.filter((r) => r.status === "PENDING").length,
      certificatePendingCount: certificateRequests.filter((r) => r.status === "PENDING").length,
    };
  }

  async approveUnlock(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    await this.approvalsRepository.decideUnlockRequest(
      id,
      instructorUserId,
      "APPROVED",
      instructorUserId,
      note,
    );
  }

  async rejectUnlock(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    await this.approvalsRepository.decideUnlockRequest(
      id,
      instructorUserId,
      "REJECTED",
      instructorUserId,
      note,
    );
  }

  async approveBulkUnlock(ids: string[], instructorUserId: string): Promise<number> {
    return this.approvalsRepository.approveBulkUnlock(ids, instructorUserId, instructorUserId);
  }

  async approveCertificate(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    await this.approvalsRepository.decideCertificateRequest(
      id,
      instructorUserId,
      "APPROVED",
      instructorUserId,
      note,
    );
  }

  async rejectCertificate(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    await this.approvalsRepository.decideCertificateRequest(
      id,
      instructorUserId,
      "REJECTED",
      instructorUserId,
      note,
    );
  }

  async approveBulkCertificate(ids: string[], instructorUserId: string): Promise<number> {
    return this.approvalsRepository.approveBulkCertificate(ids, instructorUserId, instructorUserId);
  }
}
