import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { Redis as IORedis } from "ioredis";

export const HEARTBEAT_QUEUE = "heartbeat";

@Module({
  imports: [
    BullModule.forRoot({
      // BullMQ manages its own blocking connections and requires this to be
      // disabled on the ioredis client it's handed.
      connection: new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
        maxRetriesPerRequest: null,
      }),
    }),
    BullModule.registerQueue({ name: HEARTBEAT_QUEUE }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
