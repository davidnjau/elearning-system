import type { WhatsAppSession } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class WhatsAppSessionRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByPhone(chatPhone: string): Promise<WhatsAppSession | null> {
    return this.prisma.whatsAppSession.findUnique({ where: { chatPhone } });
  }

  upsert(
    chatPhone: string,
    data: { flow: string | null; state: string | null; context: object },
  ): Promise<WhatsAppSession> {
    return this.prisma.whatsAppSession.upsert({
      where: { chatPhone },
      create: { chatPhone, ...data },
      update: data,
    });
  }

  clear(chatPhone: string): Promise<void> {
    return this.prisma.whatsAppSession
      .delete({ where: { chatPhone } })
      .then(() => undefined)
      .catch(() => undefined);
  }
}
