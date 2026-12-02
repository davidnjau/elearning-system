import { Body, Controller, Delete, Get, Param, Patch, Post, Put, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  StudioCourseDto,
  StudioCreateCourseRequestDto,
  StudioCurriculumInputDto,
  StudioLessonPatchDto,
  StudioModulePatchDto,
  StudioSettingsRequestDto,
  StudioValidationIssueDto,
} from "../dto/studio.dto.js";
import { StudioService } from "../services/studio.service.js";

@Controller("studio/courses")
@UseGuards(SessionGuard, RolesGuard)
@Roles("INSTRUCTOR")
export class StudioController {
  constructor(private readonly studioService: StudioService) {}

  @Get()
  @ApiOperation({ summary: "List the signed-in instructor's draft courses" })
  @ApiOkResponse({ type: StudioCourseDto, isArray: true })
  list(@CurrentUser() user: UserWithRoles): Promise<StudioCourseDto[]> {
    return this.studioService.list(user.id);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get a draft course owned by the signed-in instructor" })
  @ApiOkResponse({ type: StudioCourseDto })
  getById(@Param("id") id: string, @CurrentUser() user: UserWithRoles): Promise<StudioCourseDto> {
    return this.studioService.getById(id, user.id);
  }

  @Post()
  @ApiOperation({ summary: "Create a new draft course with its initial curriculum" })
  @ApiOkResponse({ type: StudioCourseDto })
  create(
    @Body() body: StudioCreateCourseRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StudioCourseDto> {
    return this.studioService.create(user.id, body);
  }

  @Put(":id/curriculum")
  @ApiOperation({ summary: "Replace a draft course's modules and lessons" })
  @ApiOkResponse({ type: StudioCourseDto })
  updateCurriculum(
    @Param("id") id: string,
    @Body() body: StudioCurriculumInputDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StudioCourseDto> {
    return this.studioService.updateCurriculum(id, user.id, body.modules);
  }

  @Patch(":id/settings")
  @ApiOperation({ summary: "Update a draft course's title/category/format/price" })
  @ApiOkResponse({ type: StudioCourseDto })
  updateSettings(
    @Param("id") id: string,
    @Body() body: StudioSettingsRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StudioCourseDto> {
    return this.studioService.updateSettings(id, user.id, body);
  }

  @Patch(":id/lessons/:lessonId")
  @ApiOperation({ summary: "Save one lesson's details from the builder's side sheet" })
  @ApiOkResponse({ type: StudioCourseDto })
  updateLesson(
    @Param("id") id: string,
    @Param("lessonId") lessonId: string,
    @Body() body: StudioLessonPatchDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StudioCourseDto> {
    return this.studioService.updateLesson(id, lessonId, user.id, body);
  }

  @Patch(":id/modules/:moduleId")
  @ApiOperation({ summary: "Save one module's details from the builder's side sheet" })
  @ApiOkResponse({ type: StudioCourseDto })
  updateModule(
    @Param("id") id: string,
    @Param("moduleId") moduleId: string,
    @Body() body: StudioModulePatchDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StudioCourseDto> {
    return this.studioService.updateModule(id, moduleId, user.id, body);
  }

  @Get(":id/validation")
  @ApiOperation({ summary: "List every curriculum problem blocking save/publish, with item ids" })
  @ApiOkResponse({ type: StudioValidationIssueDto, isArray: true })
  getValidation(
    @Param("id") id: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<StudioValidationIssueDto[]> {
    return this.studioService.getValidationIssues(id, user.id);
  }

  @Post(":id/publish")
  @ApiOperation({ summary: "Publish a draft course" })
  @ApiOkResponse({ type: StudioCourseDto })
  publish(@Param("id") id: string, @CurrentUser() user: UserWithRoles): Promise<StudioCourseDto> {
    return this.studioService.publish(id, user.id);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Discard a draft course" })
  async discard(
    @Param("id") id: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ discarded: true }> {
    await this.studioService.discard(id, user.id);
    return { discarded: true };
  }
}
