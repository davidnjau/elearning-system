import { NestFactory } from "@nestjs/core";
import "reflect-metadata";

import { AppModule } from "./app.module.js";
import { logger } from "./logger.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false });
  app.enableShutdownHooks();
  logger.info("worker ready — heartbeat cron firing every minute");
}

void bootstrap();
