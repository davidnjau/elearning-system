import type { CohortMemberRole } from "@centop/contracts";
import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const cohortMemberInclude = {
  user: { select: { id: true, name: true, avatarUrl: true } },
} satisfies Prisma.CohortMemberInclude;

export type CohortMemberRecord = Prisma.CohortMemberGetPayload<{
  include: typeof cohortMemberInclude;
}>;

@Injectable()
export class CohortMemberRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(cohortId: string): Promise<CohortMemberRecord[]> {
    return this.prisma.cohortMember.findMany({
      where: { cohortId },
      include: cohortMemberInclude,
      orderBy: { addedAt: "asc" },
    });
  }

  findMembership(cohortId: string, userId: string): Promise<CohortMemberRecord | null> {
    return this.prisma.cohortMember.findUnique({
      where: { cohortId_userId: { cohortId, userId } },
      include: cohortMemberInclude,
    });
  }

  add(cohortId: string, userId: string, role: CohortMemberRole): Promise<CohortMemberRecord> {
    return this.prisma.cohortMember.create({
      data: { cohortId, userId, role },
      include: cohortMemberInclude,
    });
  }

  updateRole(
    cohortId: string,
    userId: string,
    role: CohortMemberRole,
  ): Promise<CohortMemberRecord> {
    return this.prisma.cohortMember.update({
      where: { cohortId_userId: { cohortId, userId } },
      data: { role },
      include: cohortMemberInclude,
    });
  }

  remove(cohortId: string, userId: string): Promise<void> {
    return this.prisma.cohortMember
      .delete({ where: { cohortId_userId: { cohortId, userId } } })
      .then(() => undefined);
  }
}
