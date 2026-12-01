import { Processor, WorkerHost } from "@nestjs/bullmq";
import type { Job } from "bullmq";

import { logger } from "../logger.js";
import { HEARTBEAT_QUEUE } from "../queue.module.js";

@Processor(HEARTBEAT_QUEUE)
export class HeartbeatProcessor extends WorkerHost {
  process(job: Job<{ firedAt: string }>): Promise<void> {
    logger.info({ jobId: job.id, firedAt: job.data.firedAt }, "heartbeat ok");
    return Promise.resolve();
  }
}
