import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import {
  AdminLearnerDetailDto,
  AdminLearnerListQueryDto,
  AdminLearnerSummaryDto,
  UpdateLearnerDetailsRequestDto,
  UpdateLearnerStatusRequestDto,
} from "../dto/admin-learner.dto.js";
import { AdminLearnersService } from "../services/admin-learners.service.js";

@Controller("admin/learners")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminLearnersController {
  constructor(private readonly adminLearnersService: AdminLearnersService) {}

  @Get()
  @ApiOperation({ summary: "List all learners" })
  @ApiOkResponse({ type: AdminLearnerSummaryDto, isArray: true })
  list(@Query() query: AdminLearnerListQueryDto): Promise<AdminLearnerSummaryDto[]> {
    return this.adminLearnersService.list(query.search);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one learner's profile and enrollments" })
  @ApiOkResponse({ type: AdminLearnerDetailDto })
  getById(@Param("id") id: string): Promise<AdminLearnerDetailDto> {
    return this.adminLearnersService.getDetail(id);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Suspend or reactivate a learner account" })
  @ApiOkResponse({ type: AdminLearnerSummaryDto })
  updateStatus(
    @Param("id") id: string,
    @Body() body: UpdateLearnerStatusRequestDto,
  ): Promise<AdminLearnerSummaryDto> {
    return this.adminLearnersService.updateStatus(id, body.action);
  }

  @Patch(":id/details")
  @ApiOperation({ summary: "Edit a learner's name, email or phone" })
  @ApiOkResponse({ type: AdminLearnerSummaryDto })
  updateDetails(
    @Param("id") id: string,
    @Body() body: UpdateLearnerDetailsRequestDto,
  ): Promise<AdminLearnerSummaryDto> {
    return this.adminLearnersService.updateDetails(id, body);
  }
}
