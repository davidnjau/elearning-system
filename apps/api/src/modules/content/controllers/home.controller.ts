import { Controller, Get, Header } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { HomeResponseDto } from "../dto/home.dto.js";
import { HomeService } from "../services/home.service.js";

@Controller("home")
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  @Get()
  @Header("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400")
  @ApiOperation({
    summary: "Aggregate home-page content: stats, featured courses/instructors, articles",
  })
  @ApiOkResponse({ type: HomeResponseDto })
  async getHome(): Promise<HomeResponseDto> {
    return this.homeService.getHome();
  }
}
