import { Body, Controller, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { SubmitPartnershipApplicationRequestDto } from "../dto/application.dto.js";
import { PartnershipApplicationService } from "../services/partnership-application.service.js";

@Controller("applications")
export class PartnershipApplicationsController {
  constructor(private readonly applicationService: PartnershipApplicationService) {}

  @Post()
  @ApiOperation({ summary: "Submit a public partner/instructor application ('Partner with us')" })
  @ApiOkResponse({ schema: { properties: { id: { type: "string" } } } })
  submit(@Body() body: SubmitPartnershipApplicationRequestDto): Promise<{ id: string }> {
    return this.applicationService.submit(body);
  }
}
