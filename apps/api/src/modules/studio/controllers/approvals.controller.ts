import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { ApprovalsInboxResponseDto, DecideApprovalRequestDto } from "../dto/studio.dto.js";
import { ApprovalsInboxService } from "../services/approvals-inbox.service.js";

@Controller("studio/approvals")
@UseGuards(SessionGuard, RolesGuard)
@Roles("INSTRUCTOR")
export class ApprovalsController {
  constructor(private readonly approvalsInboxService: ApprovalsInboxService) {}

  @Get()
  @ApiOperation({ summary: "List unlock and certificate requests across the instructor's courses" })
  @ApiOkResponse({ type: ApprovalsInboxResponseDto })
  list(@CurrentUser() user: UserWithRoles): Promise<ApprovalsInboxResponseDto> {
    return this.approvalsInboxService.list(user.id);
  }

  @Post("unlock/:id/approve")
  @ApiOperation({ summary: "Approve a learner's unlock request" })
  async approveUnlock(
    @Param("id") id: string,
    @Body() body: DecideApprovalRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ decided: true }> {
    await this.approvalsInboxService.approveUnlock(id, user.id, body.note);
    return { decided: true };
  }

  @Post("unlock/:id/reject")
  @ApiOperation({ summary: "Reject a learner's unlock request" })
  async rejectUnlock(
    @Param("id") id: string,
    @Body() body: DecideApprovalRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ decided: true }> {
    await this.approvalsInboxService.rejectUnlock(id, user.id, body.note);
    return { decided: true };
  }

  @Post("unlock/approve-bulk")
  @ApiOperation({ summary: "Approve every pending unlock request in the given list" })
  async approveBulkUnlock(
    @Body() body: { ids: string[] },
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ approved: number }> {
    const approved = await this.approvalsInboxService.approveBulkUnlock(body.ids, user.id);
    return { approved };
  }

  @Post("certificate/:id/approve")
  @ApiOperation({
    summary: "Approve a learner's certificate request — the only place a certificate is issued",
  })
  async approveCertificate(
    @Param("id") id: string,
    @Body() body: DecideApprovalRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ decided: true }> {
    await this.approvalsInboxService.approveCertificate(id, user.id, body.note);
    return { decided: true };
  }

  @Post("certificate/:id/reject")
  @ApiOperation({ summary: "Reject a learner's certificate request" })
  async rejectCertificate(
    @Param("id") id: string,
    @Body() body: DecideApprovalRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ decided: true }> {
    await this.approvalsInboxService.rejectCertificate(id, user.id, body.note);
    return { decided: true };
  }

  @Post("certificate/approve-bulk")
  @ApiOperation({ summary: "Approve every pending certificate request in the given list" })
  async approveBulkCertificate(
    @Body() body: { ids: string[] },
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ approved: number }> {
    const approved = await this.approvalsInboxService.approveBulkCertificate(body.ids, user.id);
    return { approved };
  }
}
