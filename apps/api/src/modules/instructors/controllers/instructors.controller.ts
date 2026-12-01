import { Controller, Get, Header, Param } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { InstructorProfileDto, InstructorSummaryDto } from "../dto/instructor.dto.js";
import { InstructorsService } from "../services/instructors.service.js";

@Controller("instructors")
export class InstructorsController {
  constructor(private readonly instructorsService: InstructorsService) {}

  @Get()
  @Header("Cache-Control", "public, s-maxage=1800")
  @ApiOperation({ summary: "List active instructors" })
  @ApiOkResponse({ type: InstructorSummaryDto, isArray: true })
  async list(): Promise<InstructorSummaryDto[]> {
    return this.instructorsService.list();
  }

  @Get(":slug")
  @Header("Cache-Control", "public, s-maxage=1800")
  @ApiOperation({ summary: "Get an active instructor's profile and published courses" })
  @ApiOkResponse({ type: InstructorProfileDto })
  async getBySlug(@Param("slug") slug: string): Promise<InstructorProfileDto> {
    return this.instructorsService.getBySlug(slug);
  }
}
