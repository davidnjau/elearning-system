import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  InstructorAccountSummaryDto,
  MyInstructorAgreementResponseDto,
} from "../dto/admin-instructor.dto.js";
import { AdminInstructorsService } from "../services/admin-instructors.service.js";

/// Instructor-facing, own data only — distinct from the ADMIN-gated
/// controllers in this module.
@Controller("me/instructor")
@UseGuards(SessionGuard, RolesGuard)
@Roles("INSTRUCTOR")
export class MyInstructorController {
  constructor(private readonly adminInstructorsService: AdminInstructorsService) {}

  @Get("agreement")
  @ApiOperation({ summary: "Get my current commission agreement and any upcoming change" })
  @ApiOkResponse({ type: MyInstructorAgreementResponseDto })
  getMyAgreement(@CurrentUser() user: UserWithRoles): Promise<MyInstructorAgreementResponseDto> {
    return this.adminInstructorsService.getMyAgreement(user.id);
  }

  @Get("summary")
  @ApiOperation({ summary: "Get my own courses/enrolments/earnings summary" })
  @ApiOkResponse({ type: InstructorAccountSummaryDto })
  getMySummary(@CurrentUser() user: UserWithRoles): Promise<InstructorAccountSummaryDto> {
    return this.adminInstructorsService.getMySummary(user.id);
  }
}
