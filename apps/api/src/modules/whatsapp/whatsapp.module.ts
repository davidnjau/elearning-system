import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { Redis as IORedis } from "ioredis";

import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { LearningModule } from "../learning/learning.module.js";

import { AccountLinkController } from "./controllers/account-link.controller.js";
import { AdminBroadcastController } from "./controllers/admin-broadcast.controller.js";
import { AdminWhatsAppSessionController } from "./controllers/admin-session.controller.js";
import { WhatsAppWebhookController } from "./controllers/whatsapp-webhook.controller.js";
import { WhatsAppBroadcastRepository } from "./repositories/whatsapp-broadcast.repository.js";
import { WhatsAppLinkNumberRepository } from "./repositories/whatsapp-link-number.repository.js";
import { WhatsAppLinkTokenRepository } from "./repositories/whatsapp-link-token.repository.js";
import { WhatsAppMessageRepository } from "./repositories/whatsapp-message.repository.js";
import { WhatsAppSendRepository } from "./repositories/whatsapp-send.repository.js";
import { WhatsAppSessionRepository } from "./repositories/whatsapp-session.repository.js";
import { WhatsAppWebhookEventRepository } from "./repositories/whatsapp-webhook-event.repository.js";
import { AccountLinkService } from "./services/account-link.service.js";
import { BroadcastService } from "./services/broadcast.service.js";
import { ConversationService } from "./services/conversation.service.js";
import { WahaSessionService } from "./services/waha-session.service.js";
import { WhatsAppSendService } from "./services/whatsapp-send.service.js";
import { WHATSAPP_OUTBOUND_QUEUE } from "./whatsapp.constants.js";

@Module({
  imports: [
    AuthModule,
    CatalogModule,
    LearningModule,
    BullModule.forRoot({
      connection: new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
        maxRetriesPerRequest: null,
      }),
    }),
    BullModule.registerQueue({ name: WHATSAPP_OUTBOUND_QUEUE }),
  ],
  controllers: [
    WhatsAppWebhookController,
    AccountLinkController,
    AdminBroadcastController,
    AdminWhatsAppSessionController,
  ],
  providers: [
    AccountLinkService,
    ConversationService,
    WhatsAppSendService,
    BroadcastService,
    WahaSessionService,
    WhatsAppSessionRepository,
    WhatsAppLinkTokenRepository,
    WhatsAppLinkNumberRepository,
    WhatsAppSendRepository,
    WhatsAppWebhookEventRepository,
    WhatsAppBroadcastRepository,
    WhatsAppMessageRepository,
  ],
})
export class WhatsAppModule {}
