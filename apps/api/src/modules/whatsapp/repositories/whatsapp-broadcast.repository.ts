import type { WhatsAppBroadcast } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface CreateBroadcastData {
  createdById: string;
  body: string;
  courseId?: string;
  audience: string;
  customPhone?: string;
}

@Injectable()
export class WhatsAppBroadcastRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateBroadcastData): Promise<WhatsAppBroadcast> {
    return this.prisma.whatsAppBroadcast.create({
      data: { ...data, status: "draft" },
    });
  }

  /// Phones opted in to proactive WhatsApp sends, optionally narrowed to one
  /// role — the broadcast audience for ALL/INSTRUCTORS/LEARNERS. Not used
  /// for CUSTOM_PHONE, which sends to one admin-specified number directly.
  listOptedInPhones(role?: "INSTRUCTOR" | "LEARNER"): Promise<{ phone: string | null }[]> {
    return this.prisma.user.findMany({
      where: {
        phone: { not: null },
        whatsappOptedInAt: { not: null },
        roles: role ? { some: { role } } : undefined,
      },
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
