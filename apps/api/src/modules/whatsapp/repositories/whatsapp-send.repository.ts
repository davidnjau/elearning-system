import type { WhatsAppSend } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface CreateSendData {
  chatPhone: string;
  module: string;
  kind: string;
  payload: object;
  scheduledAt?: Date;
}

@Injectable()
export class WhatsAppSendRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateSendData): Promise<WhatsAppSend> {
    return this.prisma.whatsAppSend.create({ data });
  }
}
