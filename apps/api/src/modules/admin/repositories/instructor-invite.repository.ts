import type { InstructorAffiliationType, PayoutFrequency, Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const inviteWithRelationsInclude = {
  invitedBy: true,
  proposedPartner: true,
} satisfies Prisma.InstructorInviteInclude;

export type InstructorInviteWithRelations = Prisma.InstructorInviteGetPayload<{
  include: typeof inviteWithRelationsInclude;
}>;

export interface CreateInviteData {
  email?: string;
  phone?: string;
  invitedById: string;
  name: string;
  proposedCommissionBps: number;
  proposedFrequency: PayoutFrequency;
  proposedAffiliationType: InstructorAffiliationType;
  proposedPartnerId?: string;
  message?: string;
  tokenHash: string;
  expiresAt: Date;
}

@Injectable()
export class InstructorInviteRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateInviteData): Promise<InstructorInviteWithRelations> {
    return this.prisma.instructorInvite.create({
      data,
      include: inviteWithRelationsInclude,
    });
  }

  findByTokenHash(tokenHash: string): Promise<InstructorInviteWithRelations | null> {
    return this.prisma.instructorInvite.findUnique({
      where: { tokenHash },
      include: inviteWithRelationsInclude,
    });
  }

  markAccepted(id: string): Promise<void> {
    return this.prisma.instructorInvite
      .update({ where: { id }, data: { acceptedAt: new Date() } })
      .then(() => undefined);
  }
}
