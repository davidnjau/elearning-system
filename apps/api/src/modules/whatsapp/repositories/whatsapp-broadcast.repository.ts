import type { WhatsAppBroadcast } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class WhatsAppBroadcastRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(createdById: string, body: string, courseId?: string): Promise<WhatsAppBroadcast> {
    return this.prisma.whatsAppBroadcast.create({
      data: { createdById, body, courseId, status: "draft" },
    });
  }

  /// Phones opted in to proactive WhatsApp sends — the broadcast audience.
  listOptedInPhones(): Promise<{ phone: string | null }[]> {
    return this.prisma.user.findMany({
      where: { phone: { not: null }, whatsappOptedInAt: { not: null } },
      select: { phone: true },
    });
  }

  markSent(id: string, sentCount: number): Promise<WhatsAppBroadcast> {
    return this.prisma.whatsAppBroadcast.update({
      where: { id },
      data: { status: "sent", sentCount },
    });
  }

  list(): Promise<WhatsAppBroadcast[]> {
    return this.prisma.whatsAppBroadcast.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  }
}
