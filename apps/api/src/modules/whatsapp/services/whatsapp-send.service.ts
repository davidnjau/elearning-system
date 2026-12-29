import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import type { Queue } from "bullmq";

import { WhatsAppSendRepository } from "../repositories/whatsapp-send.repository.js";
import { WHATSAPP_OUTBOUND_QUEUE } from "../whatsapp.constants.js";

export interface EnqueueWhatsAppSendOptions {
  chatPhone: string;
  module: string;
  kind: string;
  payload: { type: "text"; text: string };
  scheduledAt?: Date;
}

/// The ONLY way any module may trigger a WhatsApp message — writes the
/// durable WhatsAppSend row (status source of truth) and enqueues the
/// BullMQ job apps/worker's processor drains. Nothing in apps/api is
/// allowed to call the WAHA client directly.
@Injectable()
export class WhatsAppSendService {
  constructor(
    private readonly sendRepository: WhatsAppSendRepository,
    @InjectQueue(WHATSAPP_OUTBOUND_QUEUE) private readonly queue: Queue,
  ) {}

  async enqueue(opts: EnqueueWhatsAppSendOptions): Promise<string> {
    const send = await this.sendRepository.create({
      chatPhone: opts.chatPhone,
      module: opts.module,
      kind: opts.kind,
      payload: opts.payload,
      scheduledAt: opts.scheduledAt,
    });
    await this.queue.add(
      "send",
      { sendId: send.id },
      opts.scheduledAt ? { delay: Math.max(0, opts.scheduledAt.getTime() - Date.now()) } : {},
    );
    return send.id;
  }
}
