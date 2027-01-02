import { Module } from "@nestjs/common";
import { APP_PIPE } from "@nestjs/core";
import { LoggerModule } from "nestjs-pino";
import { ZodValidationPipe } from "nestjs-zod";

import { pinoConfig } from "./common/logger/pino.config.js";
import { AdminModule } from "./modules/admin/admin.module.js";
import { ApplicationsModule } from "./modules/applications/applications.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { CatalogModule } from "./modules/catalog/catalog.module.js";
import { CohortsModule } from "./modules/cohorts/cohorts.module.js";
import { ContentModule } from "./modules/content/content.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { InstructorsModule } from "./modules/instructors/instructors.module.js";
import { LearningModule } from "./modules/learning/learning.module.js";
import { PaymentsModule } from "./modules/payments/payments.module.js";
import { PlatformSettingsModule } from "./modules/platform-settings/platform-settings.module.js";
import { StudioModule } from "./modules/studio/studio.module.js";
import { UploadsModule } from "./modules/uploads/uploads.module.js";
import { WhatsAppModule } from "./modules/whatsapp/whatsapp.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [
    LoggerModule.forRoot(pinoConfig),
    PrismaModule,
    HealthModule,
    AuthModule,
    CatalogModule,
    InstructorsModule,
    ContentModule,
    StudioModule,
    LearningModule,
    AdminModule,
    WhatsAppModule,
    UploadsModule,
    PlatformSettingsModule,
    PaymentsModule,
    ApplicationsModule,
    CohortsModule,
  ],
  providers: [{ provide: APP_PIPE, useClass: ZodValidationPipe }],
})
export class AppModule {}
