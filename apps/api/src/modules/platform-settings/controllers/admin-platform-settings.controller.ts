import { Body, Controller, Put, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import {
  PlatformSettingsDto,
  UpdatePlatformSettingsRequestDto,
} from "../dto/platform-settings.dto.js";
import { PlatformSettingsRepository } from "../repositories/platform-settings.repository.js";

@Controller("admin/platform-settings")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminPlatformSettingsController {
  constructor(private readonly repository: PlatformSettingsRepository) {}

  @Put()
  @ApiOperation({ summary: "Set the platform's display name and/or logo" })
  @ApiOkResponse({ type: PlatformSettingsDto })
  set(@Body() body: UpdatePlatformSettingsRequestDto): Promise<PlatformSettingsDto> {
    return this.repository.set(body);
  }
}
