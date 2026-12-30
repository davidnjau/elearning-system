import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { LearningModule } from "../learning/learning.module.js";
import { PaymentsModule } from "../payments/payments.module.js";

import { AccountLinkController } from "./controllers/account-link.controller.js";
import { AdminBroadcastController } from "./controllers/admin-broadcast.controller.js";
import { AdminWhatsAppSessionController } from "./controllers/admin-session.controller.js";
import { WhatsAppWebhookController } from "./controllers/whatsapp-webhook.controller.js";
import { WhatsAppBroadcastRepository } from "./repositories/whatsapp-broadcast.repository.js";
import { WhatsAppLinkNumberRepository } from "./repositories/whatsapp-link-number.repository.js";
import { WhatsAppLinkTokenRepository } from "./repositories/whatsapp-link-token.repository.js";
import { WhatsAppMessageRepository } from "./repositories/whatsapp-message.repository.js";
import { WhatsAppSessionRepository } from "./repositories/whatsapp-session.repository.js";
import { WhatsAppWebhookEventRepository } from "./repositories/whatsapp-webhook-event.repository.js";
import { AccountLinkService } from "./services/account-link.service.js";
import { BroadcastService } from "./services/broadcast.service.js";
import { ConversationService } from "./services/conversation.service.js";
import { WahaSessionService } from "./services/waha-session.service.js";
import { WhatsAppNotifyModule } from "./whatsapp-notify.module.js";

@Module({
  imports: [AuthModule, CatalogModule, LearningModule, PaymentsModule, WhatsAppNotifyModule],
  controllers: [
    WhatsAppWebhookController,
    AccountLinkController,
    AdminBroadcastController,
    AdminWhatsAppSessionController,
  ],
  providers: [
    AccountLinkService,
    ConversationService,
    BroadcastService,
    WahaSessionService,
    WhatsAppSessionRepository,
    WhatsAppLinkTokenRepository,
    WhatsAppLinkNumberRepository,
    WhatsAppWebhookEventRepository,
    WhatsAppBroadcastRepository,
    WhatsAppMessageRepository,
  ],
})
export class WhatsAppModule {}
