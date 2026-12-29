import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface CreatePasswordResetTokenData {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

@Injectable()
export class PasswordResetRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreatePasswordResetTokenData) {
    return this.prisma.passwordResetToken.create({ data });
  }

  findByTokenHash(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({ where: { tokenHash } });
  }

  markUsed(id: string): Promise<void> {
    return this.prisma.passwordResetToken
      .update({ where: { id }, data: { usedAt: new Date() } })
      .then(() => undefined);
  }
}
