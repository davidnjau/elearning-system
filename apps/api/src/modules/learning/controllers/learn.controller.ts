import { Body, Controller, Get, Headers, Param, Post, Put, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { AuthService } from "../../auth/services/auth.service.js";
import { CourseOutlineDto, SaveLessonNoteRequestDto } from "../dto/learning.dto.js";
import { CourseOutlineService } from "../services/course-outline.service.js";
import { ProgressService } from "../services/progress.service.js";

@Controller()
export class LearnController {
  constructor(
    private readonly courseOutlineService: CourseOutlineService,
    private readonly progressService: ProgressService,
    private readonly authService: AuthService,
  ) {}

  @Get("learn/:slug/outline")
  @ApiOperation({
    summary: "Get a course's module/lesson outline — preview-only when signed out or not enrolled",
  })
  @ApiOkResponse({ type: CourseOutlineDto })
  async getOutline(
    @Param("slug") slug: string,
    @Headers("authorization") authorization?: string,
  ): Promise<CourseOutlineDto> {
    const userId = await this.resolveOptionalUserId(authorization);
    return this.courseOutlineService.getOutline(userId, slug);
  }

  @Post("lessons/:id/complete")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Mark a lesson complete for the signed-in, enrolled learner" })
  async completeLesson(
    @Param("id") lessonId: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ completed: true }> {
    await this.progressService.completeLesson(user.id, lessonId);
    return { completed: true };
  }

  @Put("lessons/:id/note")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Save the signed-in learner's note for a lesson" })
  async saveNote(
    @Param("id") lessonId: string,
    @Body() body: SaveLessonNoteRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ saved: true }> {
    await this.progressService.saveNote(user.id, lessonId, body.note);
    return { saved: true };
  }

  private async resolveOptionalUserId(authorization?: string): Promise<string | null> {
    if (!authorization?.startsWith("Bearer ")) return null;
    const token = authorization.slice("Bearer ".length);
    const user = await this.authService.resolveUser(token);
    return user?.id ?? null;
  }
}
