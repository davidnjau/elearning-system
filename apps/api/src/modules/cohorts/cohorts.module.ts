import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { CohortsController } from "./controllers/cohorts.controller.js";
import { CohortMemberRepository } from "./repositories/cohort-member.repository.js";
import { CohortMessageRepository } from "./repositories/cohort-message.repository.js";
import { CohortRepository } from "./repositories/cohort.repository.js";
import { CohortMembersService } from "./services/cohort-members.service.js";
import { CohortMessagesService } from "./services/cohort-messages.service.js";
import { CohortsService } from "./services/cohorts.service.js";

@Module({
  imports: [AuthModule, WhatsAppNotifyModule],
  controllers: [CohortsController],
  providers: [
    CohortsService,
    CohortMembersService,
    CohortMessagesService,
    CohortRepository,
    CohortMemberRepository,
    CohortMessageRepository,
  ],
})
export class CohortsModule {}
