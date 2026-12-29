import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const SINGLETON_ID = "singleton";

@Injectable()
export class WhatsAppLinkNumberRepository {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<string | null> {
    const row = await this.prisma.whatsAppLinkNumber.findUnique({ where: { id: SINGLETON_ID } });
    return row?.number ?? null;
  }

  async set(number: string): Promise<string> {
    const row = await this.prisma.whatsAppLinkNumber.upsert({
      where: { id: SINGLETON_ID },
      create: { id: SINGLETON_ID, number },
      update: { number },
    });
    return row.number;
  }
}
