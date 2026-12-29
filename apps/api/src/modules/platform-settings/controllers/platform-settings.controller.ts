import { Controller, Get } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { PlatformSettingsDto } from "../dto/platform-settings.dto.js";
import { PlatformSettingsRepository } from "../repositories/platform-settings.repository.js";

/// Public — every page, signed in or not, needs this to render the
/// header/footer brand mark.
@Controller("platform-settings")
export class PlatformSettingsController {
  constructor(private readonly repository: PlatformSettingsRepository) {}

  @Get()
  @ApiOperation({ summary: "Get the platform's display name and logo" })
  @ApiOkResponse({ type: PlatformSettingsDto })
  get(): Promise<PlatformSettingsDto> {
    return this.repository.get();
  }
}
