import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class WhatsAppWebhookEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Returns null if eventKey already exists (duplicate delivery) — the
  /// caller should skip processing in that case. Same
  /// insert-with-conflict-ignore idiom as the reference bot's
  /// webhook_events table.
  async createIfNew(
    eventKey: string,
    eventType: string,
    payload: unknown,
  ): Promise<{ id: string } | null> {
    try {
      const row = await this.prisma.whatsAppWebhookEvent.create({
        data: { eventKey, eventType, payload: payload as object },
        select: { id: true },
      });
      return row;
    } catch (err) {
      if (this.isUniqueConstraintError(err)) return null;
      throw err;
    }
  }

  markProcessed(id: string): Promise<void> {
    return this.prisma.whatsAppWebhookEvent
      .update({ where: { id }, data: { processedAt: new Date() } })
      .then(() => undefined);
  }

  markError(id: string, error: string): Promise<void> {
    return this.prisma.whatsAppWebhookEvent
      .update({ where: { id }, data: { error } })
      .then(() => undefined);
  }

  private isUniqueConstraintError(err: unknown): boolean {
    return (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    );
  }
}
