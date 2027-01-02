import type { CohortSummary, CreateCohortRequest, UpdateCohortRequest } from "@centop/contracts";
import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";

import { CohortMemberRepository } from "../repositories/cohort-member.repository.js";
import type { CohortRecord } from "../repositories/cohort.repository.js";
import { CohortRepository } from "../repositories/cohort.repository.js";

export interface RequestingUser {
  id: string;
  isAdmin: boolean;
}

@Injectable()
export class CohortsService {
  constructor(
    private readonly cohortRepository: CohortRepository,
    private readonly memberRepository: CohortMemberRepository,
  ) {}

  async list(user: RequestingUser): Promise<CohortSummary[]> {
    const cohorts = await this.cohortRepository.listVisibleTo(user);
    const withRoles = await Promise.all(
      cohorts.map(async (cohort) => {
        const membership = await this.memberRepository.findMembership(cohort.id, user.id);
        return toSummary(cohort, user, membership?.role ?? null);
      }),
    );
    return withRoles;
  }

  async create(user: RequestingUser, input: CreateCohortRequest): Promise<CohortSummary> {
    const cohort = await this.cohortRepository.create({
      name: input.name,
      description: input.description,
      ownerId: user.id,
      postingPolicy: input.postingPolicy,
      expiresAt: new Date(input.expiresAt),
    });
    return toSummary(cohort, user, "ADMIN");
  }

  /// Any cohort member, the owner, or a platform admin may view a cohort —
  /// this is the one shared visibility check every other cohort endpoint
  /// (members, messages) also relies on.
  async getVisible(user: RequestingUser, cohortId: string): Promise<CohortRecord> {
    const cohort = await this.cohortRepository.findById(cohortId);
    if (!cohort) throw new NotFoundException("Cohort not found");
    if (user.isAdmin || cohort.ownerId === user.id) return cohort;
    const membership = await this.memberRepository.findMembership(cohortId, user.id);
    if (!membership) throw new NotFoundException("Cohort not found");
    return cohort;
  }

  async getSummary(user: RequestingUser, cohortId: string): Promise<CohortSummary> {
    const cohort = await this.getVisible(user, cohortId);
    const membership = await this.memberRepository.findMembership(cohortId, user.id);
    return toSummary(cohort, user, membership?.role ?? null);
  }

  async update(
    user: RequestingUser,
    cohortId: string,
    input: UpdateCohortRequest,
  ): Promise<CohortSummary> {
    const cohort = await this.requireManageable(user, cohortId);
    const updated = await this.cohortRepository.update(cohort.id, {
      name: input.name,
      description: input.description,
      postingPolicy: input.postingPolicy,
      expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
    });
    const membership = await this.memberRepository.findMembership(cohortId, user.id);
    return toSummary(updated, user, membership?.role ?? null);
  }

  async delete(user: RequestingUser, cohortId: string): Promise<void> {
    const cohort = await this.requireManageable(user, cohortId);
    await this.cohortRepository.delete(cohort.id);
  }

  /// Settings/deletion are restricted to the owner or a platform admin —
  /// deliberately narrower than member management, which cohort-admin
  /// members may also do (see CohortMembersService).
  async requireManageable(user: RequestingUser, cohortId: string): Promise<CohortRecord> {
    const cohort = await this.cohortRepository.findById(cohortId);
    if (!cohort) throw new NotFoundException("Cohort not found");
    if (!user.isAdmin && cohort.ownerId !== user.id) {
      throw new ForbiddenException("Only the cohort's owner or a platform admin can do this");
    }
    return cohort;
  }
}

function toSummary(
  cohort: CohortRecord,
  user: RequestingUser,
  myRole: "ADMIN" | "MEMBER" | null,
): CohortSummary {
  return {
    id: cohort.id,
    name: cohort.name,
    description: cohort.description,
    ownerId: cohort.ownerId,
    ownerName: cohort.owner.name,
    postingPolicy: cohort.postingPolicy,
    expiresAt: cohort.expiresAt.toISOString(),
    isExpired: cohort.expiresAt.getTime() < Date.now(),
    memberCount: cohort._count.members,
    myRole,
    isOwner: cohort.ownerId === user.id,
    createdAt: cohort.createdAt.toISOString(),
  };
}
