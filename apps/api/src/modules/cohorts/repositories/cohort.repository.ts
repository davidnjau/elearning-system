import type { CohortPostingPolicy } from "@centop/contracts";
import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const cohortInclude = {
  owner: { select: { id: true, name: true } },
  _count: { select: { members: true } },
} satisfies Prisma.CohortInclude;

export type CohortRecord = Prisma.CohortGetPayload<{ include: typeof cohortInclude }>;

export interface CreateCohortData {
  name: string;
  description?: string;
  ownerId: string;
  postingPolicy: CohortPostingPolicy;
  expiresAt: Date;
}

export interface UpdateCohortData {
  name?: string;
  description?: string | null;
  postingPolicy?: CohortPostingPolicy;
  expiresAt?: Date;
}

@Injectable()
export class CohortRepository {
  constructor(private readonly prisma: PrismaService) {}

  /// Admins see every cohort; everyone else sees only cohorts they own or
  /// are a member of — the single list endpoint serves both "cohorts I
  /// manage" and "cohorts I'm in" views.
  listVisibleTo(user: { id: string; isAdmin: boolean }): Promise<CohortRecord[]> {
    return this.prisma.cohort.findMany({
      where: user.isAdmin
        ? undefined
        : { OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }] },
      include: cohortInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  findById(id: string): Promise<CohortRecord | null> {
    return this.prisma.cohort.findUnique({ where: { id }, include: cohortInclude });
  }

  async create(data: CreateCohortData): Promise<CohortRecord> {
    const cohort = await this.prisma.cohort.create({ data });
    await this.prisma.cohortMember.create({
      data: { cohortId: cohort.id, userId: data.ownerId, role: "ADMIN" },
    });
    const created = await this.findById(cohort.id);
    if (!created) throw new Error(`Cohort ${cohort.id} not found after creation`);
    return created;
  }

  async update(id: string, data: UpdateCohortData): Promise<CohortRecord> {
    await this.prisma.cohort.update({ where: { id }, data });
    const updated = await this.findById(id);
    if (!updated) throw new Error(`Cohort ${id} not found after update`);
    return updated;
  }

  delete(id: string): Promise<void> {
    return this.prisma.cohort.delete({ where: { id } }).then(() => undefined);
  }
}
