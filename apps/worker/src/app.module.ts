import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";

import { HeartbeatCron } from "./crons/heartbeat.cron.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { HeartbeatProcessor } from "./processors/heartbeat.processor.js";
import { QueueModule } from "./queue.module.js";
import { WhatsAppNudgesCron } from "./whatsapp/nudges.cron.js";
import { WhatsAppOutboundProcessor } from "./whatsapp/outbound.processor.js";

@Module({
  imports: [ScheduleModule.forRoot(), QueueModule, PrismaModule],
  providers: [HeartbeatCron, HeartbeatProcessor, WhatsAppOutboundProcessor, WhatsAppNudgesCron],
})
export class AppModule {}
