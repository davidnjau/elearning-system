import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { Redis as IORedis } from "ioredis";

export const HEARTBEAT_QUEUE = "heartbeat";
/// Shared by name only (not a shared TS constant) with apps/api's producer-only
/// registration of the same queue — apps/api enqueues WhatsAppSend jobs here,
/// this app is the only consumer. Keep the literal in sync with
/// apps/api/src/modules/whatsapp/services/whatsapp-send.service.ts.
export const WHATSAPP_OUTBOUND_QUEUE = "whatsapp-outbound";

@Module({
  imports: [
    BullModule.forRoot({
      // BullMQ manages its own blocking connections and requires this to be
      // disabled on the ioredis client it's handed.
      connection: new IORedis(process.env.REDIS_URL ?? "redis://localhost:6379", {
        maxRetriesPerRequest: null,
      }),
    }),
    BullModule.registerQueue({ name: HEARTBEAT_QUEUE }, { name: WHATSAPP_OUTBOUND_QUEUE }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
