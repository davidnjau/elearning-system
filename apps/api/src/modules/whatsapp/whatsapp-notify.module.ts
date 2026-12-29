import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { Redis as IORedis } from "ioredis";

import { WhatsAppSendRepository } from "./repositories/whatsapp-send.repository.js";
import { WhatsAppSendService } from "./services/whatsapp-send.service.js";
import { WHATSAPP_OUTBOUND_QUEUE } from "./whatsapp.constants.js";

/// Split out of WhatsAppModule so any module can send a WhatsApp
/// notification without importing WhatsAppModule itself — WhatsAppModule
/// already imports LearningModule (for the inbound bot's browse/progress/
/// enrol commands), so LearningModule importing WhatsAppModule back would
/// be circular. This module has no dependency on learning/studio/admin, so
/// all of them can import it safely.
@Module({
  imports: [
    BullModule.forRoot({
      connection: new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
        maxRetriesPerRequest: null,
      }),
    }),
    BullModule.registerQueue({ name: WHATSAPP_OUTBOUND_QUEUE }),
  ],
  providers: [WhatsAppSendService, WhatsAppSendRepository],
  exports: [WhatsAppSendService],
})
export class WhatsAppNotifyModule {}
