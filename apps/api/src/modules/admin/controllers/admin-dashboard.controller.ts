import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import { AdminDashboardResponseDto } from "../dto/admin-dashboard.dto.js";
import { AdminDashboardService } from "../services/admin-dashboard.service.js";

@Controller("admin/dashboard")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminDashboardController {
  constructor(private readonly adminDashboardService: AdminDashboardService) {}

  @Get()
  @ApiOperation({
    summary: "Admin overview: headline stats, enrolment funnel, partner/instructor/course tables",
  })
  @ApiOkResponse({ type: AdminDashboardResponseDto })
  getDashboard(): Promise<AdminDashboardResponseDto> {
    return this.adminDashboardService.getDashboard();
  }
}
