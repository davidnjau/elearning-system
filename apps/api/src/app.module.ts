import { Module } from "@nestjs/common";
import { APP_PIPE } from "@nestjs/core";
import { LoggerModule } from "nestjs-pino";
import { ZodValidationPipe } from "nestjs-zod";

import { pinoConfig } from "./common/logger/pino.config.js";
import { CatalogModule } from "./modules/catalog/catalog.module.js";
import { ContentModule } from "./modules/content/content.module.js";
import { HealthModule } from "./modules/health/health.module.js";
import { InstructorsModule } from "./modules/instructors/instructors.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [
    LoggerModule.forRoot(pinoConfig),
    PrismaModule,
    HealthModule,
    CatalogModule,
    InstructorsModule,
    ContentModule,
  ],
  providers: [{ provide: APP_PIPE, useClass: ZodValidationPipe }],
})
export class AppModule {}
