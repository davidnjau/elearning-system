import { Module } from "@nestjs/common";
import { LoggerModule } from "nestjs-pino";

import { pinoConfig } from "./common/logger/pino.config.js";
import { HealthModule } from "./modules/health/health.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";

@Module({
  imports: [LoggerModule.forRoot(pinoConfig), PrismaModule, HealthModule],
})
export class AppModule {}
