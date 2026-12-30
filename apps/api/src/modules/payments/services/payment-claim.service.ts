import type {
  AdminPaymentClaimListQuery,
  AdminPaymentClaimListResponse,
  PaymentInstructions,
} from "@centop/contracts";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { EnrollmentRepository } from "../../learning/repositories/enrollment.repository.js";
import { EnrollmentService } from "../../learning/services/enrollment.service.js";
import { PlatformSettingsRepository } from "../../platform-settings/repositories/platform-settings.repository.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import {
  type PaymentClaimWithDetail,
  PaymentClaimRepository,
} from "../repositories/payment-claim.repository.js";

function toInstructions(
  claim: PaymentClaimWithDetail,
  paybillNumber: string | null,
): PaymentInstructions {
  return {
    claimId: claim.id,
    courseTitle: claim.course.title,
    paybillNumber,
    accountNumber: claim.accountNumber,
    amountKsh: Math.round(claim.amountMinor / 100),
    mpesaReference: claim.mpesaReference,
    status: claim.status,
    decisionNote: claim.decisionNote,
  };
}

@Injectable()
export class PaymentClaimService {
  constructor(
    private readonly claimRepository: PaymentClaimRepository,
    private readonly courseRepository: CourseRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly enrollmentService: EnrollmentService,
    private readonly platformSettingsRepository: PlatformSettingsRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async getCurrentClaim(userId: string, courseSlug: string): Promise<PaymentInstructions | null> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) throw new NotFoundException(`Course "${courseSlug}" not found`);
    const claim = await this.claimRepository.findLatestForUserAndCourse(userId, course.id);
    if (!claim) return null;
    const settings = await this.platformSettingsRepository.get();
    return toInstructions(claim, settings.mpesaPaybillNumber);
  }

  /// Creates a fresh claim (new account number) on first attempt or after a
  /// rejection; reuses the existing one otherwise — never spawns duplicate
  /// claims for the same in-progress attempt.
  async getOrCreateClaim(userId: string, courseSlug: string): Promise<PaymentInstructions> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) throw new NotFoundException(`Course "${courseSlug}" not found`);
    if (course.isFree) {
      throw new BadRequestException("This course is free — enrol directly, no payment needed.");
    }

    const existingEnrollment = await this.enrollmentRepository.findByUserAndCourse(
      userId,
      course.id,
    );
    if (existingEnrollment) {
      throw new ConflictException("You're already enrolled in this course");
    }

    const latest = await this.claimRepository.findLatestForUserAndCourse(userId, course.id);
    const claim =
      latest && latest.status !== "REJECTED"
        ? latest
        : await this.claimRepository.create({
            userId,
            courseId: course.id,
            amountMinor: course.priceMinor,
          });

    const settings = await this.platformSettingsRepository.get();
    return toInstructions(claim, settings.mpesaPaybillNumber);
  }

  async submitReference(
    userId: string,
    courseSlug: string,
    mpesaReference: string,
  ): Promise<PaymentInstructions> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) throw new NotFoundException(`Course "${courseSlug}" not found`);

    const claim = await this.claimRepository.findLatestForUserAndCourse(userId, course.id);
    if (claim?.status !== "PENDING" || claim.userId !== userId) {
      throw new NotFoundException("No pending payment claim found for this course");
    }

    const updated = await this.claimRepository.submitReference(claim.id, mpesaReference.trim());
    const settings = await this.platformSettingsRepository.get();
    return toInstructions(updated, settings.mpesaPaybillNumber);
  }

  async listForAdmin(filter: AdminPaymentClaimListQuery): Promise<AdminPaymentClaimListResponse> {
    const claims = await this.claimRepository.findForAdmin(filter);
    return {
      claims: claims.map((claim) => ({
        id: claim.id,
        learnerName: claim.user.name,
        learnerPhone: claim.user.phone,
        courseTitle: claim.course.title,
        accountNumber: claim.accountNumber,
        amountKsh: Math.round(claim.amountMinor / 100),
        mpesaReference: claim.mpesaReference,
        status: claim.status,
        createdAt: claim.createdAt.toISOString(),
        submittedAt: claim.submittedAt?.toISOString() ?? null,
        decidedAt: claim.decidedAt?.toISOString() ?? null,
        decisionNote: claim.decisionNote,
      })),
      pendingCount: await this.claimRepository.countPendingWithReference(),
    };
  }

  async approve(id: string, adminUserId: string, note: string | undefined): Promise<void> {
    const before = await this.claimRepository.findById(id);
    if (!before) throw new NotFoundException(`Payment claim "${id}" not found`);
    if (before.status !== "PENDING") {
      throw new ConflictException("This payment claim has already been decided");
    }

    await this.claimRepository.decide(id, "APPROVED", adminUserId, note);
    // source: "whatsapp" here isn't literal — it's reusing enroll()'s "skip
    // the generic learner notification" switch, since the payment-approved
    // message below is the better, more specific one for this path.
    await this.enrollmentService.enroll(before.userId, before.course.slug, "whatsapp");
    await this.notify(
      before,
      `🎓 Your payment for "${before.course.title}" was approved! You're enrolled — reply "learn" to start.`,
    );
  }

  async reject(id: string, adminUserId: string, note: string): Promise<void> {
    const before = await this.claimRepository.findById(id);
    if (!before) throw new NotFoundException(`Payment claim "${id}" not found`);
    if (before.status !== "PENDING") {
      throw new ConflictException("This payment claim has already been decided");
    }

    await this.claimRepository.decide(id, "REJECTED", adminUserId, note);
    await this.notify(
      before,
      `😕 Your payment for "${before.course.title}" wasn't approved: ${note}\n\nCheck the account number and M-Pesa reference, then try again.`,
    );
  }

  private async notify(claim: PaymentClaimWithDetail, text: string): Promise<void> {
    if (!claim.user.phone || !claim.user.whatsappOptedInAt) return;
    await this.sendService.enqueue({
      chatPhone: claim.user.phone,
      module: "notifications",
      kind: "payment_decision",
      payload: { type: "text", text },
    });
  }
}
