import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { AccountSummaryDto, DashboardResponseDto } from "../dto/learning.dto.js";
import { ProgressService } from "../services/progress.service.js";

@Controller("me")
export class DashboardController {
  constructor(private readonly progressService: ProgressService) {}

  @Get("dashboard")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Get the signed-in learner's enrollments and progress" })
  @ApiOkResponse({ type: DashboardResponseDto })
  getDashboard(@CurrentUser() user: UserWithRoles): Promise<DashboardResponseDto> {
    return this.progressService.getDashboard(user.id);
  }

  @Get("summary")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Get the signed-in user's learning summary (My Profile page)" })
  @ApiOkResponse({ type: AccountSummaryDto })
  getAccountSummary(@CurrentUser() user: UserWithRoles): Promise<AccountSummaryDto> {
    return this.progressService.getAccountSummary(user.id);
  }
}
