import type { CertificateStatusResponse } from "@centop/contracts";
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { CertificateRequestRepository } from "../repositories/certificate-request.repository.js";
import { EnrollmentRepository } from "../repositories/enrollment.repository.js";
import { GateRepository } from "../repositories/gate.repository.js";
import { UnlockRequestRepository } from "../repositories/unlock-request.repository.js";

@Injectable()
export class ApprovalService {
  constructor(
    private readonly gateRepository: GateRepository,
    private readonly unlockRequestRepository: UnlockRequestRepository,
    private readonly certificateRequestRepository: CertificateRequestRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly courseRepository: CourseRepository,
  ) {}

  /// Idempotent — 409 if a request is already pending, matching the spec's
  /// "re-opens an existing request" rule for a prior rejection.
  async requestUnlock(userId: string, gateId: string, message?: string): Promise<void> {
    const courseId = await this.gateRepository.findCourseIdForGate(gateId);
    if (!courseId) throw new NotFoundException(`Gate "${gateId}" not found`);

    const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) throw new ForbiddenException("Enroll in this course to request access");

    const existing = await this.unlockRequestRepository.findByGateAndEnrollment(
      gateId,
      enrollment.id,
    );
    if (!existing) {
      await this.unlockRequestRepository.create(gateId, enrollment.id, message);
      return;
    }
    if (existing.status === "PENDING") {
      throw new ConflictException("A request for this item is already pending");
    }
    if (existing.status === "REJECTED") {
      await this.unlockRequestRepository.reopen(existing.id, message);
    }
    // APPROVED: already unlocked, nothing to do.
  }

  async requestCertificate(userId: string, courseSlug: string): Promise<void> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) throw new NotFoundException(`Course "${courseSlug}" not found`);

    const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, course.id);
    if (!enrollment) throw new ForbiddenException("Enroll in this course to request a certificate");

    await this.certificateRequestRepository.upsertPending(enrollment.id, {
      completedAt: new Date().toISOString(),
      quizScores: [],
      notes: [],
    });
  }

  async getCertificateStatus(
    userId: string,
    courseSlug: string,
  ): Promise<CertificateStatusResponse> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) throw new NotFoundException(`Course "${courseSlug}" not found`);

    const enrollment = await this.enrollmentRepository.findByUserAndCourse(userId, course.id);
    if (!enrollment)
      throw new ForbiddenException("Enroll in this course to check certificate status");

    if (enrollment.certificateIssuedAt) {
      return { status: "ISSUED", decisionNote: null, missingRequirements: [] };
    }

    const request = await this.certificateRequestRepository.findByEnrollmentId(enrollment.id);
    if (request?.status === "PENDING") {
      return { status: "PENDING", decisionNote: null, missingRequirements: [] };
    }
    if (request?.status === "REJECTED") {
      return { status: "REJECTED", decisionNote: request.decisionNote, missingRequirements: [] };
    }

    return {
      status: "NOT_ELIGIBLE",
      decisionNote: null,
      missingRequirements: ["Complete every required lesson to become eligible"],
    };
  }
}
