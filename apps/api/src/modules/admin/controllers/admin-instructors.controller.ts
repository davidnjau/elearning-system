import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  AdminInstructorDetailDto,
  AdminInstructorListQueryDto,
  AdminInstructorSummaryDto,
  CreateAgreementRequestDto,
  InstructorAgreementDto,
  InviteInstructorRequestDto,
  PromoteInstructorRequestDto,
  UpdateInstructorAffiliationRequestDto,
  UpdateInstructorStatusRequestDto,
  UpdateUserDetailsRequestDto,
} from "../dto/admin-instructor.dto.js";
import { AdminInstructorsService } from "../services/admin-instructors.service.js";
import { InstructorInviteService } from "../services/instructor-invite.service.js";

@Controller("admin/instructors")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminInstructorsController {
  constructor(
    private readonly adminInstructorsService: AdminInstructorsService,
    private readonly instructorInviteService: InstructorInviteService,
  ) {}

  @Get()
  @ApiOperation({ summary: "List instructors with their current commission/affiliation" })
  @ApiOkResponse({ type: AdminInstructorSummaryDto, isArray: true })
  list(@Query() query: AdminInstructorListQueryDto): Promise<AdminInstructorSummaryDto[]> {
    return this.adminInstructorsService.list(query);
  }

  @Post("invite")
  @ApiOperation({ summary: "Invite a new instructor (or an existing user) by email/phone" })
  invite(
    @Body() body: InviteInstructorRequestDto,
    @CurrentUser() admin: UserWithRoles,
  ): Promise<{ id: string }> {
    return this.instructorInviteService.createInvite(admin.id, body);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one instructor's affiliation, agreement history and courses" })
  @ApiOkResponse({ type: AdminInstructorDetailDto })
  getById(@Param("id") id: string): Promise<AdminInstructorDetailDto> {
    return this.adminInstructorsService.getDetail(id);
  }

  @Post()
  @ApiOperation({ summary: "Promote an existing user directly to instructor (no invite step)" })
  @ApiOkResponse({ type: AdminInstructorSummaryDto })
  promote(
    @Body() body: PromoteInstructorRequestDto,
    @CurrentUser() admin: UserWithRoles,
  ): Promise<AdminInstructorSummaryDto> {
    return this.adminInstructorsService.promoteExistingUser(admin.id, body);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Suspend, reactivate or offboard an instructor" })
  @ApiOkResponse({ type: AdminInstructorSummaryDto })
  updateStatus(
    @Param("id") id: string,
    @Body() body: UpdateInstructorStatusRequestDto,
  ): Promise<AdminInstructorSummaryDto> {
    return this.adminInstructorsService.updateStatus(id, body.action);
  }

  @Patch(":id/details")
  @ApiOperation({ summary: "Edit an instructor's name, email, phone or photo" })
  @ApiOkResponse({ type: AdminInstructorSummaryDto })
  updateDetails(
    @Param("id") id: string,
    @Body() body: UpdateUserDetailsRequestDto,
  ): Promise<AdminInstructorSummaryDto> {
    return this.adminInstructorsService.updateDetails(id, body);
  }

  @Patch(":id/affiliation")
  @ApiOperation({ summary: "Change an instructor's affiliation (Individual/Partner/Centafrique)" })
  @ApiOkResponse({ type: AdminInstructorSummaryDto })
  updateAffiliation(
    @Param("id") id: string,
    @Body() body: UpdateInstructorAffiliationRequestDto,
  ): Promise<AdminInstructorSummaryDto> {
    return this.adminInstructorsService.updateAffiliation(id, body.affiliationType, body.partnerId);
  }

  @Post(":id/agreements")
  @ApiOperation({
    summary: "Set a new commission/payout-frequency agreement, effective a future date",
  })
  @ApiOkResponse({ type: InstructorAgreementDto })
  createAgreement(
    @Param("id") id: string,
    @Body() body: CreateAgreementRequestDto,
    @CurrentUser() admin: UserWithRoles,
  ): Promise<InstructorAgreementDto> {
    return this.adminInstructorsService.createAgreement(id, admin.id, {
      commissionBps: body.commissionBps,
      frequency: body.frequency,
      effectiveFrom: new Date(body.effectiveFrom),
      note: body.note,
    });
  }

  @Get(":id/agreements")
  @ApiOperation({ summary: "List an instructor's agreement history" })
  @ApiOkResponse({ type: InstructorAgreementDto, isArray: true })
  getAgreements(@Param("id") id: string): Promise<InstructorAgreementDto[]> {
    return this.adminInstructorsService.getAgreementHistory(id);
  }
}
