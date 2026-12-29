import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const SINGLETON_ID = "singleton";

export interface LinkNumberInfo {
  number: string;
  updatedAt: Date;
}

@Injectable()
export class WhatsAppLinkNumberRepository {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<LinkNumberInfo | null> {
    const row = await this.prisma.whatsAppLinkNumber.findUnique({ where: { id: SINGLETON_ID } });
    return row ? { number: row.number, updatedAt: row.updatedAt } : null;
  }

  /// `changed` tells the caller whether this is actually a different number
  /// than before — used to decide whether the WAHA session needs restarting
  /// (a session's engine/auth is tied to whatever number last scanned the
  /// QR, so a new number needs a fresh one).
  async set(number: string): Promise<LinkNumberInfo & { changed: boolean }> {
    const existing = await this.get();
    const row = await this.prisma.whatsAppLinkNumber.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, number },
      update: { number },
    });
    return { number: row.number, updatedAt: row.updatedAt, changed: existing?.number !== number };
  }
}
