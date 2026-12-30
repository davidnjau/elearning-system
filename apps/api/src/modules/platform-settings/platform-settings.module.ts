import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";

import { AdminPlatformSettingsController } from "./controllers/admin-platform-settings.controller.js";
import { PlatformSettingsController } from "./controllers/platform-settings.controller.js";
import { PlatformSettingsRepository } from "./repositories/platform-settings.repository.js";

@Module({
  imports: [AuthModule],
  controllers: [PlatformSettingsController, AdminPlatformSettingsController],
  providers: [PlatformSettingsRepository],
  exports: [PlatformSettingsRepository],
})
export class PlatformSettingsModule {}
