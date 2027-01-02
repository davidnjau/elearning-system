import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { LearningModule } from "../learning/learning.module.js";
import { PlatformSettingsModule } from "../platform-settings/platform-settings.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { AdminPaymentClaimsController } from "./controllers/admin-payment-claims.controller.js";
import { MpesaCallbackController } from "./controllers/mpesa-callback.controller.js";
import { PaymentClaimsController } from "./controllers/payment-claims.controller.js";
import { PaymentClaimRepository } from "./repositories/payment-claim.repository.js";
import { PaymentClaimService } from "./services/payment-claim.service.js";

@Module({
  imports: [
    AuthModule,
    CatalogModule,
    LearningModule,
    PlatformSettingsModule,
    WhatsAppNotifyModule,
  ],
  controllers: [PaymentClaimsController, AdminPaymentClaimsController, MpesaCallbackController],
  providers: [PaymentClaimService, PaymentClaimRepository],
  exports: [PaymentClaimService],
})
export class PaymentsModule {}
