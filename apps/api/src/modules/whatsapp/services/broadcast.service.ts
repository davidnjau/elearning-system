import type { WhatsAppBroadcast, WhatsAppBroadcastAudience } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { normalizePhone } from "../domain/phone.js";
import { WhatsAppBroadcastRepository } from "../repositories/whatsapp-broadcast.repository.js";

import { WhatsAppSendService } from "./whatsapp-send.service.js";

@Injectable()
export class BroadcastService {
  constructor(
    private readonly broadcastRepository: WhatsAppBroadcastRepository,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async create(
    createdById: string,
    body: string,
    audience: WhatsAppBroadcastAudience,
    courseId?: string,
    customPhone?: string,
  ): Promise<WhatsAppBroadcast> {
    const normalizedCustomPhone: string | undefined =
      audience === "CUSTOM_PHONE" && customPhone
        ? (normalizePhone(customPhone) ?? undefined)
        : undefined;
    const broadcast = await this.broadcastRepository.create({
      createdById,
      body,
      courseId,
      audience,
      customPhone: normalizedCustomPhone,
    });

    const phones =
      audience === "CUSTOM_PHONE"
        ? normalizedCustomPhone
          ? [normalizedCustomPhone]
          : []
        : (
            await this.broadcastRepository.listOptedInPhones(
              audience === "INSTRUCTORS"
                ? "INSTRUCTOR"
                : audience === "LEARNERS"
                  ? "LEARNER"
                  : undefined,
            )
          )
            .map((recipient) => recipient.phone)
            .filter((phone): phone is string => Boolean(phone));

    let sentCount = 0;
    for (const phone of phones) {
      await this.sendService.enqueue({
        chatPhone: `${phone}@c.us`,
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
    audience: string;
    customPhone: string | null;
    status: string;
    sentCount: number;
    createdAt: Date;
  }): WhatsAppBroadcast {
    return {
      id: row.id,
      body: row.body,
      courseId: row.courseId,
      audience: row.audience as WhatsAppBroadcastAudience,
      customPhone: row.customPhone,
      status: row.status,
      sentCount: row.sentCount,
      createdAt: row.createdAt.toISOString(),
    };
  }
}
