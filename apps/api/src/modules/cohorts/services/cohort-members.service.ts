import type {
  AddCohortMemberRequest,
  CohortMember as CohortMemberDto,
  UpdateCohortMemberRoleRequest,
} from "@centop/contracts";
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { normalizePhone } from "../../whatsapp/domain/phone.js";
import type { CohortMemberRecord } from "../repositories/cohort-member.repository.js";
import { CohortMemberRepository } from "../repositories/cohort-member.repository.js";
import { CohortRepository } from "../repositories/cohort.repository.js";

import type { RequestingUser } from "./cohorts.service.js";

@Injectable()
export class CohortMembersService {
  constructor(
    private readonly cohortRepository: CohortRepository,
    private readonly memberRepository: CohortMemberRepository,
    private readonly userAuthRepository: UserAuthRepository,
  ) {}

  async list(user: RequestingUser, cohortId: string): Promise<CohortMemberDto[]> {
    await this.requireVisible(user, cohortId);
    const members = await this.memberRepository.list(cohortId);
    return members.map(toDto);
  }

  async add(
    user: RequestingUser,
    cohortId: string,
    input: AddCohortMemberRequest,
  ): Promise<CohortMemberDto> {
    await this.requireCanManage(user, cohortId);

    const target = await this.resolveUser(input);
    const existing = await this.memberRepository.findMembership(cohortId, target.id);
    if (existing) throw new BadRequestException("This person is already a member");

    const created = await this.memberRepository.add(cohortId, target.id, input.role);
    return toDto(created);
  }

  async updateRole(
    user: RequestingUser,
    cohortId: string,
    targetUserId: string,
    input: UpdateCohortMemberRoleRequest,
  ): Promise<CohortMemberDto> {
    await this.requireCanManage(user, cohortId);
    const existing = await this.memberRepository.findMembership(cohortId, targetUserId);
    if (!existing) throw new NotFoundException("This person isn't a member of this cohort");
    const updated = await this.memberRepository.updateRole(cohortId, targetUserId, input.role);
    return toDto(updated);
  }

  async remove(user: RequestingUser, cohortId: string, targetUserId: string): Promise<void> {
    const cohort = await this.requireCanManage(user, cohortId);
    if (targetUserId === cohort.ownerId) {
      throw new BadRequestException("The cohort's owner can't be removed as a member");
    }
    const existing = await this.memberRepository.findMembership(cohortId, targetUserId);
    if (!existing) throw new NotFoundException("This person isn't a member of this cohort");
    await this.memberRepository.remove(cohortId, targetUserId);
  }

  private async resolveUser(input: AddCohortMemberRequest) {
    if (input.email) {
      const user = await this.userAuthRepository.findByEmail(input.email);
      if (user) return user;
    }
    if (input.phone) {
      const normalized = normalizePhone(input.phone);
      if (!normalized) throw new BadRequestException("Enter a valid phone number.");
      const user = await this.userAuthRepository.findByPhone(normalized);
      if (user) return user;
    }
    throw new NotFoundException("No CENTOP account found with that email or phone number");
  }

  private async requireVisible(user: RequestingUser, cohortId: string) {
    const cohort = await this.cohortRepository.findById(cohortId);
    if (!cohort) throw new NotFoundException("Cohort not found");
    if (user.isAdmin || cohort.ownerId === user.id) return cohort;
    const membership = await this.memberRepository.findMembership(cohortId, user.id);
    if (!membership) throw new NotFoundException("Cohort not found");
    return cohort;
  }

  /// Member management is allowed for a platform admin, the cohort's owner,
  /// or any existing cohort-ADMIN member — "the admin can add more admins"
  /// means cohort admins can manage the roster, not just the owner.
  private async requireCanManage(user: RequestingUser, cohortId: string) {
    const cohort = await this.cohortRepository.findById(cohortId);
    if (!cohort) throw new NotFoundException("Cohort not found");
    if (user.isAdmin || cohort.ownerId === user.id) return cohort;
    const membership = await this.memberRepository.findMembership(cohortId, user.id);
    if (membership?.role !== "ADMIN") {
      throw new ForbiddenException("Only a cohort admin or the owner can manage members");
    }
    return cohort;
  }
}

function toDto(member: CohortMemberRecord): CohortMemberDto {
  return {
    userId: member.user.id,
    name: member.user.name,
    avatarUrl: member.user.avatarUrl,
    role: member.role,
    addedAt: member.addedAt.toISOString(),
  };
}
