import { Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { CertificateStatusResponseDto, EnrollResponseDto } from "../dto/learning.dto.js";
import { ApprovalService } from "../services/approval.service.js";
import { EnrollmentService } from "../services/enrollment.service.js";

@Controller("courses")
export class EnrollmentController {
  constructor(
    private readonly enrollmentService: EnrollmentService,
    private readonly approvalService: ApprovalService,
  ) {}

  @Post(":slug/enroll")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Enroll the signed-in user in a published course" })
  @ApiOkResponse({ type: EnrollResponseDto })
  enroll(
    @Param("slug") slug: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<EnrollResponseDto> {
    return this.enrollmentService.enroll(user.id, slug);
  }

  @Post(":slug/certificate-request")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Request certificate review for an INSTRUCTOR_APPROVAL course" })
  async requestCertificate(
    @Param("slug") slug: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ requested: true }> {
    await this.approvalService.requestCertificate(user.id, slug);
    return { requested: true };
  }

  @Get(":slug/certificate-status")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Get the signed-in learner's certificate status for a course" })
  @ApiOkResponse({ type: CertificateStatusResponseDto })
  getCertificateStatus(
    @Param("slug") slug: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<CertificateStatusResponseDto> {
    return this.approvalService.getCertificateStatus(user.id, slug);
  }
}
