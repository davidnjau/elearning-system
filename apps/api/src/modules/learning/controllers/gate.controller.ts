import { Body, Controller, Param, Post, UseGuards } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { CreateUnlockRequestDto } from "../dto/learning.dto.js";
import { ApprovalService } from "../services/approval.service.js";

@Controller()
@UseGuards(SessionGuard)
export class GateController {
  constructor(private readonly approvalService: ApprovalService) {}

  @Post("gates/:gateId/requests")
  @ApiOperation({ summary: "Request instructor approval to unlock a gated module/lesson" })
  async requestUnlock(
    @Param("gateId") gateId: string,
    @Body() body: CreateUnlockRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ created: true }> {
    await this.approvalService.requestUnlock(user.id, gateId, body.message);
    return { created: true };
  }
}
