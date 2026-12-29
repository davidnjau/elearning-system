import { Body, Controller, Get, Param, Patch, Query, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import {
  AdminCourseListQueryDto,
  AdminCourseSummaryDto,
  UpdateCourseFeaturedRequestDto,
  UpdateCourseStatusRequestDto,
} from "../dto/admin-course.dto.js";
import { AdminCoursesService } from "../services/admin-courses.service.js";

@Controller("admin/courses")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminCoursesController {
  constructor(private readonly adminCoursesService: AdminCoursesService) {}

  @Get()
  @ApiOperation({ summary: "List all courses across every instructor" })
  @ApiOkResponse({ type: AdminCourseSummaryDto, isArray: true })
  list(@Query() query: AdminCourseListQueryDto): Promise<AdminCourseSummaryDto[]> {
    return this.adminCoursesService.list(query);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Publish, unpublish or archive a course" })
  @ApiOkResponse({ type: AdminCourseSummaryDto })
  updateStatus(
    @Param("id") id: string,
    @Body() body: UpdateCourseStatusRequestDto,
  ): Promise<AdminCourseSummaryDto> {
    return this.adminCoursesService.updateStatus(id, body.status);
  }

  @Patch(":id/featured")
  @ApiOperation({ summary: "Feature or unfeature a course on the home page" })
  @ApiOkResponse({ type: AdminCourseSummaryDto })
  updateFeatured(
    @Param("id") id: string,
    @Body() body: UpdateCourseFeaturedRequestDto,
  ): Promise<AdminCourseSummaryDto> {
    return this.adminCoursesService.updateFeatured(id, body.isFeatured);
  }
}
