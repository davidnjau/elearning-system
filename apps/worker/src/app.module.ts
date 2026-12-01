import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";

import { HeartbeatCron } from "./crons/heartbeat.cron.js";
import { HeartbeatProcessor } from "./processors/heartbeat.processor.js";
import { QueueModule } from "./queue.module.js";

@Module({
  imports: [ScheduleModule.forRoot(), QueueModule],
  providers: [HeartbeatCron, HeartbeatProcessor],
})
export class AppModule {}
