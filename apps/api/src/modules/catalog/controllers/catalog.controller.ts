import { Controller, Get, Header, Param, Query } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import {
  CourseCurriculumDto,
  CourseDetailDto,
  CourseListQueryDto,
  CourseListResponseDto,
} from "../dto/course.dto.js";
import { CatalogService } from "../services/catalog.service.js";

const PUBLIC_CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=86400";

@Controller("courses")
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @Header("Cache-Control", PUBLIC_CACHE_CONTROL)
  @ApiOperation({ summary: "List published courses with search, filters and facets" })
  @ApiOkResponse({ type: CourseListResponseDto })
  async list(@Query() query: CourseListQueryDto): Promise<CourseListResponseDto> {
    return this.catalogService.list(query);
  }

  @Get(":slug")
  @Header("Cache-Control", PUBLIC_CACHE_CONTROL)
  @ApiOperation({ summary: "Get a published course by slug" })
  @ApiOkResponse({ type: CourseDetailDto })
  async getBySlug(@Param("slug") slug: string): Promise<CourseDetailDto> {
    return this.catalogService.getBySlug(slug);
  }

  @Get(":slug/curriculum")
  @Header("Cache-Control", PUBLIC_CACHE_CONTROL)
  @ApiOperation({ summary: "Get the curriculum (modules + lessons) for a published course" })
  @ApiOkResponse({ type: CourseCurriculumDto })
  async getCurriculum(@Param("slug") slug: string): Promise<CourseCurriculumDto> {
    return this.catalogService.getCurriculum(slug);
  }
}
