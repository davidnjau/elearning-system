import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import {
  PartnerDto,
  PartnerInputDto,
  PartnerListQueryDto,
  PartnerStatusInputDto,
} from "../dto/admin-partner.dto.js";
import { PartnersService } from "../services/partners.service.js";

@Controller("admin/partners")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminPartnersController {
  constructor(private readonly partnersService: PartnersService) {}

  @Get()
  @ApiOperation({ summary: "List partner organisations" })
  @ApiOkResponse({ type: PartnerDto, isArray: true })
  list(@Query() query: PartnerListQueryDto): Promise<PartnerDto[]> {
    return this.partnersService.list(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get one partner organisation" })
  @ApiOkResponse({ type: PartnerDto })
  getById(@Param("id") id: string): Promise<PartnerDto> {
    return this.partnersService.getById(id);
  }

  @Post()
  @ApiOperation({ summary: "Create a partner organisation" })
  @ApiOkResponse({ type: PartnerDto })
  create(@Body() body: PartnerInputDto): Promise<PartnerDto> {
    return this.partnersService.create(body);
  }

  @Patch(":id")
  @ApiOperation({ summary: "Update a partner organisation's branding" })
  @ApiOkResponse({ type: PartnerDto })
  update(@Param("id") id: string, @Body() body: PartnerInputDto): Promise<PartnerDto> {
    return this.partnersService.update(id, body);
  }

  @Patch(":id/status")
  @ApiOperation({ summary: "Activate or deactivate a partner organisation" })
  @ApiOkResponse({ type: PartnerDto })
  setStatus(@Param("id") id: string, @Body() body: PartnerStatusInputDto): Promise<PartnerDto> {
    return this.partnersService.setActive(id, body.isActive);
  }
}
