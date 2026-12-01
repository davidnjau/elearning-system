import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import type { Queue } from "bullmq";

import { HEARTBEAT_QUEUE } from "../queue.module.js";

@Injectable()
export class HeartbeatCron {
  constructor(@InjectQueue(HEARTBEAT_QUEUE) private readonly heartbeatQueue: Queue) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async enqueueHeartbeat(): Promise<void> {
    await this.heartbeatQueue.add("heartbeat", { firedAt: new Date().toISOString() });
  }
}
