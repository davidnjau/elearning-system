import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { ApprovalsController } from "./controllers/approvals.controller.js";
import { StudioController } from "./controllers/studio.controller.js";
import { ApprovalsRepository } from "./repositories/approvals.repository.js";
import { StudioCourseRepository } from "./repositories/studio-course.repository.js";
import { ApprovalsInboxService } from "./services/approvals-inbox.service.js";
import { StudioService } from "./services/studio.service.js";

@Module({
  imports: [AuthModule, CatalogModule, WhatsAppNotifyModule],
  controllers: [StudioController, ApprovalsController],
  providers: [StudioService, StudioCourseRepository, ApprovalsInboxService, ApprovalsRepository],
})
export class StudioModule {}
