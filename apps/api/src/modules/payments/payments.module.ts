import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { LearningModule } from "../learning/learning.module.js";
import { PlatformSettingsModule } from "../platform-settings/platform-settings.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { AdminMpesaController } from "./controllers/admin-mpesa.controller.js";
import { AdminPaymentClaimsController } from "./controllers/admin-payment-claims.controller.js";
import { MpesaCallbackController } from "./controllers/mpesa-callback.controller.js";
import { OrdersController } from "./controllers/orders.controller.js";
import { PaymentClaimsController } from "./controllers/payment-claims.controller.js";
import { MpesaC2bRepository } from "./repositories/mpesa-c2b.repository.js";
import { MpesaStkRepository } from "./repositories/mpesa-stk.repository.js";
import { OrderRepository } from "./repositories/order.repository.js";
import { PaymentClaimRepository } from "./repositories/payment-claim.repository.js";
import { PaymentRepository } from "./repositories/payment.repository.js";
import { MpesaAuthService } from "./services/mpesa-auth.service.js";
import { MpesaC2bService } from "./services/mpesa-c2b.service.js";
import { MpesaStkService } from "./services/mpesa-stk.service.js";
import { PaymentClaimService } from "./services/payment-claim.service.js";

@Module({
  imports: [
    AuthModule,
    CatalogModule,
    LearningModule,
    PlatformSettingsModule,
    WhatsAppNotifyModule,
  ],
  controllers: [
    PaymentClaimsController,
    AdminPaymentClaimsController,
    OrdersController,
    MpesaCallbackController,
    AdminMpesaController,
  ],
  providers: [
    PaymentClaimService,
    PaymentClaimRepository,
    MpesaAuthService,
    MpesaStkService,
    MpesaStkRepository,
    MpesaC2bService,
    MpesaC2bRepository,
    OrderRepository,
    PaymentRepository,
  ],
  exports: [PaymentClaimService],
})
export class PaymentsModule {}
