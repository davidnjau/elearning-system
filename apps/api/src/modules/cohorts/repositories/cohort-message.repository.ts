import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const cohortMessageInclude = {
  author: { select: { id: true, name: true, avatarUrl: true } },
} satisfies Prisma.CohortMessageInclude;

export type CohortMessageRecord = Prisma.CohortMessageGetPayload<{
  include: typeof cohortMessageInclude;
}>;

@Injectable()
export class CohortMessageRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Keyset pagination: fetches `limit + 1` rows older than `before` (or
  /// the newest page if omitted) so the extra row reveals whether another
  /// page exists, without a separate count query. Returns oldest-first for
  /// direct rendering; callers never see the "+1" sentinel row.
  async listBefore(
    cohortId: string,
    before: Date | undefined,
    limit: number,
  ): Promise<{ messages: CohortMessageRecord[]; hasMore: boolean }> {
    const rows = await this.prisma.cohortMessage.findMany({
      where: { cohortId, createdAt: before ? { lt: before } : undefined },
      include: cohortMessageInclude,
      orderBy: { createdAt: "desc" },
      take: limit + 1,
    });
    const hasMore = rows.length > limit;
    const page = hasMore ? rows.slice(0, limit) : rows;
    return { messages: page.reverse(), hasMore };
  }

  /// For polling — only messages strictly newer than the caller's
  /// last-seen one, so an open chat never re-fetches (or re-renders) the
  /// history it already has.
  listAfter(cohortId: string, after: Date): Promise<CohortMessageRecord[]> {
    return this.prisma.cohortMessage.findMany({
      where: { cohortId, createdAt: { gt: after } },
      include: cohortMessageInclude,
      orderBy: { createdAt: "asc" },
    });
  }

  create(
    cohortId: string,
    authorId: string,
    body: string,
    isSystem = false,
  ): Promise<CohortMessageRecord> {
    return this.prisma.cohortMessage.create({
      data: { cohortId, authorId, body, isSystem },
      include: cohortMessageInclude,
    });
  }
}
