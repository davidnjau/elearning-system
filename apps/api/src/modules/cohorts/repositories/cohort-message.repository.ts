import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const cohortMessageInclude = {
  author: { select: { id: true, name: true, avatarUrl: true } },
} satisfies Prisma.CohortMessageInclude;

export type CohortMessageRecord = Prisma.CohortMessageGetPayload<{
  include: typeof cohortMessageInclude;
}>;

/// Caps how many messages a single fetch returns — enough for a chat
/// thread's first paint; real pagination can land if cohorts outgrow this.
const MESSAGE_PAGE_SIZE = 200;

@Injectable()
export class CohortMessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list(cohortId: string): Promise<CohortMessageRecord[]> {
    const messages = await this.prisma.cohortMessage.findMany({
      where: { cohortId },
      include: cohortMessageInclude,
      orderBy: { createdAt: "desc" },
      take: MESSAGE_PAGE_SIZE,
    });
    return messages.reverse();
  }

  create(cohortId: string, authorId: string, body: string): Promise<CohortMessageRecord> {
    return this.prisma.cohortMessage.create({
      data: { cohortId, authorId, body },
      include: cohortMessageInclude,
    });
  }
}
