import { Processor, WorkerHost } from "@nestjs/bullmq";
import type { Job } from "bullmq";

import { logger } from "../logger.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { WHATSAPP_OUTBOUND_QUEUE } from "../queue.module.js";

import { extractMessageId, waha } from "./waha-client.js";

export interface WhatsAppSendJobData {
  sendId: string;
}

const SEND_MAX_PER_HOUR = Number(process.env.WHATSAPP_SEND_MAX_PER_HOUR ?? 200);
const SEND_MIN_DELAY_MS = Number(process.env.WHATSAPP_SEND_MIN_DELAY_SECONDS ?? 3) * 1000;
const SEND_MAX_DELAY_MS = Number(process.env.WHATSAPP_SEND_MAX_DELAY_SECONDS ?? 10) * 1000;

function pickDelayMs(minMs: number, maxMs: number): number {
  return Math.round(minMs + Math.random() * (maxMs - minMs));
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/// The only consumer of WhatsAppSend rows, and the only thing in the whole
/// app that calls the WAHA client to actually send — mirrors the reference
/// bot's "one send worker" rule. Pacing + an hourly cap keep this honest
/// regardless of how many modules enqueue sends.
@Processor(WHATSAPP_OUTBOUND_QUEUE)
export class WhatsAppOutboundProcessor extends WorkerHost {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<WhatsAppSendJobData>): Promise<void> {
    const send = await this.prisma.whatsAppSend.findUnique({ where: { id: job.data.sendId } });
    if (!send || send.status === "sent") return;

    const sentLastHour = await this.prisma.whatsAppSend.count({
      where: { sentAt: { gt: new Date(Date.now() - 3_600_000) } },
    });
    if (sentLastHour >= SEND_MAX_PER_HOUR) {
      logger.warn({ sendId: send.id }, "hourly WhatsApp send cap reached, retrying later");
      throw new Error("hourly send cap reached"); // BullMQ retries with backoff
    }

    await waha.startTyping(send.chatPhone).catch(() => undefined);
    await sleep(pickDelayMs(SEND_MIN_DELAY_MS, SEND_MAX_DELAY_MS));

    const payload = send.payload as { type: string; text?: string };
    try {
      const result = await this.dispatch(send.chatPhone, payload);
      await waha.stopTyping(send.chatPhone).catch(() => undefined);
      const waMessageId = extractMessageId(result);
      await this.prisma.whatsAppSend.update({
        where: { id: send.id },
        data: {
          status: "sent",
          sentAt: new Date(),
          waMessageId,
          attempts: { increment: 1 },
          error: null,
        },
      });
      if (waMessageId) {
        await this.prisma.whatsAppMessage
          .create({
            data: {
              waMessageId,
              chatPhone: send.chatPhone,
              fromMe: true,
              type: payload.type,
              body: payload.text ?? null,
            },
          })
          .catch(() => undefined); // best-effort log; a duplicate id here would be a WAHA anomaly, not worth failing the send over
      }
      logger.info(
        { sendId: send.id, chatPhone: send.chatPhone, kind: send.kind },
        "WhatsApp message sent",
      );
    } catch (err) {
      await waha.stopTyping(send.chatPhone).catch(() => undefined);
      const message = (err as Error).message;
      await this.prisma.whatsAppSend.update({
        where: { id: send.id },
        data: { status: "failed", error: message, attempts: { increment: 1 } },
      });
      logger.error({ sendId: send.id, err: message }, "WhatsApp send failed");
      throw err;
    }
  }

  private dispatch(chatPhone: string, payload: { type: string; text?: string }): Promise<unknown> {
    switch (payload.type) {
      case "text":
        return waha.sendText(chatPhone, payload.text ?? "");
      default:
        throw new Error(`unknown WhatsApp send payload type: ${payload.type}`);
    }
  }
}
