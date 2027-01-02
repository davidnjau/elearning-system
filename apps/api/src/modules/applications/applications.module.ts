import { Module } from "@nestjs/common";

import { AdminModule } from "../admin/admin.module.js";
import { AuthModule } from "../auth/auth.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { AdminPartnershipApplicationsController } from "./controllers/admin-partnership-applications.controller.js";
import { PartnershipApplicationsController } from "./controllers/partnership-applications.controller.js";
import { PartnershipApplicationRepository } from "./repositories/partnership-application.repository.js";
import { PartnershipApplicationService } from "./services/partnership-application.service.js";

@Module({
  imports: [AdminModule, AuthModule, WhatsAppNotifyModule],
  controllers: [PartnershipApplicationsController, AdminPartnershipApplicationsController],
  providers: [PartnershipApplicationService, PartnershipApplicationRepository],
})
export class ApplicationsModule {}
