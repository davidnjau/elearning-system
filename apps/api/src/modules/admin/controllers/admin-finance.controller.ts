import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import { AdminFinanceSummaryDto } from "../dto/admin-finance.dto.js";
import { AdminFinanceService } from "../services/admin-finance.service.js";

@Controller("admin/finances")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminFinanceController {
  constructor(private readonly adminFinanceService: AdminFinanceService) {}

  @Get()
  @ApiOperation({
    summary: "Estimated income/disbursement summary (list price x enrollments, not real payments)",
  })
  @ApiOkResponse({ type: AdminFinanceSummaryDto })
  getSummary(): Promise<AdminFinanceSummaryDto> {
    return this.adminFinanceService.getSummary();
  }
}
