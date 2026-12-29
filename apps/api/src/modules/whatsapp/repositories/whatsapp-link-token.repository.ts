import type { WhatsAppLinkToken } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class WhatsAppLinkTokenRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, tokenHash: string, expiresAt: Date): Promise<WhatsAppLinkToken> {
    return this.prisma.whatsAppLinkToken.create({ data: { userId, tokenHash, expiresAt } });
  }

  findByHash(tokenHash: string): Promise<WhatsAppLinkToken | null> {
    return this.prisma.whatsAppLinkToken.findUnique({ where: { tokenHash } });
  }

  markConsumed(id: string): Promise<void> {
    return this.prisma.whatsAppLinkToken
      .update({ where: { id }, data: { consumedAt: new Date() } })
      .then(() => undefined);
  }
}
