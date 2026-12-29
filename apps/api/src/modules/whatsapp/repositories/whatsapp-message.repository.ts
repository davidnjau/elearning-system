import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface LogInboundMessageData {
  waMessageId: string;
  chatPhone: string;
  type: string;
  body: string | null;
}

@Injectable()
export class WhatsAppMessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async logInbound(data: LogInboundMessageData): Promise<void> {
    await this.prisma.whatsAppMessage.upsert({
      where: { waMessageId: data.waMessageId },
      create: { ...data, fromMe: false },
      update: {},
    });
  }

  async updateAck(waMessageId: string, ack: string): Promise<void> {
    await this.prisma.whatsAppMessage.updateMany({
      where: { waMessageId },
      data: { ack },
    });
  }
}
