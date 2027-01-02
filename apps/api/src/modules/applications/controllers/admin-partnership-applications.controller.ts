import type { PartnershipApplication } from "@centop/contracts";
import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  AdminPartnershipApplicationListQueryDto,
  ApprovePartnershipApplicationRequestDto,
  PartnershipApplicationDto,
  RejectPartnershipApplicationRequestDto,
} from "../dto/application.dto.js";
import { PartnershipApplicationService } from "../services/partnership-application.service.js";

@Controller("admin/applications")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminPartnershipApplicationsController {
  constructor(private readonly applicationService: PartnershipApplicationService) {}

  @Get()
  @ApiOperation({ summary: "List partnership applications by status" })
  @ApiOkResponse({ type: PartnershipApplicationDto, isArray: true })
  list(@Query() query: AdminPartnershipApplicationListQueryDto): Promise<PartnershipApplication[]> {
    return this.applicationService.list(query);
  }

  @Post(":id/approve")
  @ApiOperation({ summary: "Approve an application, registering the applicant as invited" })
  @ApiOkResponse({ type: PartnershipApplicationDto })
  approve(
    @Param("id") id: string,
    @Body() body: ApprovePartnershipApplicationRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<PartnershipApplication> {
    return this.applicationService.approve(id, user.id, body);
  }

  @Post(":id/reject")
  @ApiOperation({ summary: "Reject an application with a reason" })
  @ApiOkResponse({ type: PartnershipApplicationDto })
  reject(
    @Param("id") id: string,
    @Body() body: RejectPartnershipApplicationRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<PartnershipApplication> {
    return this.applicationService.reject(id, user.id, body.note);
  }
}
