import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";

import { UploadsController } from "./controllers/uploads.controller.js";
import { StorageService } from "./services/storage.service.js";

@Module({
  imports: [AuthModule],
  controllers: [UploadsController],
  providers: [StorageService],
  exports: [StorageService],
})
export class UploadsModule {}
