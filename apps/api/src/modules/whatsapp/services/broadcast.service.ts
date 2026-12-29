import type { WhatsAppBroadcast } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { WhatsAppBroadcastRepository } from "../repositories/whatsapp-broadcast.repository.js";

import { WhatsAppSendService } from "./whatsapp-send.service.js";

@Injectable()
export class BroadcastService {
  constructor(
    private readonly broadcastRepository: WhatsAppBroadcastRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async create(createdById: string, body: string, courseId?: string): Promise<WhatsAppBroadcast> {
    const broadcast = await this.broadcastRepository.create(createdById, body, courseId);
    const recipients = await this.broadcastRepository.listOptedInPhones();

    let sentCount = 0;
    for (const recipient of recipients) {
      if (!recipient.phone) continue;
      await this.sendService.enqueue({
        chatPhone: `${recipient.phone}@c.us`,
        module: "broadcast",
        kind: "offer",
        payload: { type: "text", text: body },
      });
      sentCount += 1;
    }

    const updated = await this.broadcastRepository.markSent(broadcast.id, sentCount);
    return this.toDto(updated);
  }

  async list(): Promise<WhatsAppBroadcast[]> {
    const rows = await this.broadcastRepository.list();
    return rows.map((row) => this.toDto(row));
  }

  private toDto(row: {
    id: string;
    body: string;
    courseId: string | null;
    status: string;
    sentCount: number;
    createdAt: Date;
  }): WhatsAppBroadcast {
    return {
      id: row.id,
      body: row.body,
      courseId: row.courseId,
      status: row.status,
      sentCount: row.sentCount,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
