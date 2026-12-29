import type { ApprovalsInboxResponse } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import type {
  CertificateDecisionNotice,
  UnlockDecisionNotice,
} from "../repositories/approvals.repository.js";
import { ApprovalsRepository } from "../repositories/approvals.repository.js";

@Injectable()
export class ApprovalsInboxService {
  constructor(
    private readonly approvalsRepository: ApprovalsRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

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
    const notice = await this.approvalsRepository.decideUnlockRequest(
      id,
      instructorUserId,
      "APPROVED",
      instructorUserId,
      note,
    );
    await this.notifyUnlockDecision(notice, true);
  }

  async rejectUnlock(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    const notice = await this.approvalsRepository.decideUnlockRequest(
      id,
      instructorUserId,
      "REJECTED",
      instructorUserId,
      note,
    );
    await this.notifyUnlockDecision(notice, false);
  }

  async approveBulkUnlock(ids: string[], instructorUserId: string): Promise<number> {
    const notices = await this.approvalsRepository.approveBulkUnlock(
      ids,
      instructorUserId,
      instructorUserId,
    );
    await Promise.all(notices.map((notice) => this.notifyUnlockDecision(notice, true)));
    return notices.length;
  }

  async approveCertificate(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    const notice = await this.approvalsRepository.decideCertificateRequest(
      id,
      instructorUserId,
      "APPROVED",
      instructorUserId,
      note,
    );
    await this.notifyCertificateDecision(notice, true);
  }

  async rejectCertificate(
    id: string,
    instructorUserId: string,
    note: string | undefined,
  ): Promise<void> {
    const notice = await this.approvalsRepository.decideCertificateRequest(
      id,
      instructorUserId,
      "REJECTED",
      instructorUserId,
      note,
    );
    await this.notifyCertificateDecision(notice, false);
  }

  async approveBulkCertificate(ids: string[], instructorUserId: string): Promise<number> {
    const notices = await this.approvalsRepository.approveBulkCertificate(
      ids,
      instructorUserId,
      instructorUserId,
    );
    await Promise.all(notices.map((notice) => this.notifyCertificateDecision(notice, true)));
    return notices.length;
  }

  private async notifyUnlockDecision(
    notice: UnlockDecisionNotice,
    approved: boolean,
  ): Promise<void> {
    if (!notice.phone || !notice.whatsappOptedIn) return;
    const text = approved
      ? `🔓 Good news! Your request to unlock "${notice.itemTitle}" in "${notice.courseTitle}" was approved.`
      : `🔒 Your request to unlock "${notice.itemTitle}" in "${notice.courseTitle}" was declined — check the course page for details.`;
    await this.sendService.enqueue({
      chatPhone: notice.phone,
      module: "notifications",
      kind: approved ? "unlock_approved" : "unlock_rejected",
      payload: { type: "text", text },
    });
  }

  private async notifyCertificateDecision(
    notice: CertificateDecisionNotice,
    approved: boolean,
  ): Promise<void> {
    if (!notice.phone || !notice.whatsappOptedIn) return;
    const text = approved
      ? `🎓 Your certificate for "${notice.courseTitle}" has been approved and issued! Check your dashboard.`
      : `😕 Your certificate request for "${notice.courseTitle}" was declined — check the course page for details.`;
    await this.sendService.enqueue({
      chatPhone: notice.phone,
      module: "notifications",
      kind: approved ? "certificate_issued" : "certificate_rejected",
      payload: { type: "text", text },
    });
  }
}
