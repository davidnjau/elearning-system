import { Body, Controller, Get, NotFoundException, Param, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import {
  NewsletterSubscribeRequestDto,
  NewsletterSubscribeResponseDto,
} from "../dto/newsletter.dto.js";
import { NewsletterService } from "../services/newsletter.service.js";

@Controller("newsletter")
export class NewsletterController {
  constructor(private readonly newsletterService: NewsletterService) {}

  @Post()
  @ApiOperation({ summary: "Subscribe to the newsletter (double opt-in)" })
  @ApiOkResponse({ type: NewsletterSubscribeResponseDto })
  async subscribe(
    @Body() body: NewsletterSubscribeRequestDto,
  ): Promise<NewsletterSubscribeResponseDto> {
    return this.newsletterService.subscribe(body.email);
  }

  @Get("confirm/:token")
  @ApiOperation({ summary: "Confirm a newsletter subscription" })
  async confirm(@Param("token") token: string): Promise<{ confirmed: true }> {
    const confirmed = await this.newsletterService.confirm(token);
    if (!confirmed) {
      throw new NotFoundException("Invalid or expired confirmation token");
    }
    return { confirmed: true };
  }
}
