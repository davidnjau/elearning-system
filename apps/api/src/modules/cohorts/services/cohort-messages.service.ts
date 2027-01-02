import type {
  CohortMessage as CohortMessageDto,
  CohortMessagePage,
  CohortMessagesQuery,
  SendCohortMessageRequest,
} from "@centop/contracts";
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { CohortMemberRepository } from "../repositories/cohort-member.repository.js";
import type { CohortMessageRecord } from "../repositories/cohort-message.repository.js";
import { CohortMessageRepository } from "../repositories/cohort-message.repository.js";
import { CohortRepository } from "../repositories/cohort.repository.js";

import type { RequestingUser } from "./cohorts.service.js";

@Injectable()
export class CohortMessagesService {
  constructor(
    private readonly cohortRepository: CohortRepository,
    private readonly memberRepository: CohortMemberRepository,
    private readonly messageRepository: CohortMessageRepository,
  ) {}

  async list(
    user: RequestingUser,
    cohortId: string,
    query: CohortMessagesQuery,
  ): Promise<CohortMessagePage> {
    await this.requireMember(user, cohortId);

    if (query.after) {
      const messages = await this.messageRepository.listAfter(cohortId, new Date(query.after));
      return { messages: messages.map(toDto), hasMore: false };
    }

    const { messages, hasMore } = await this.messageRepository.listBefore(
      cohortId,
      query.before ? new Date(query.before) : undefined,
      query.limit,
    );
    return { messages: messages.map(toDto), hasMore };
  }

  async send(
    user: RequestingUser,
    cohortId: string,
    input: SendCohortMessageRequest,
  ): Promise<CohortMessageDto> {
    const { cohort, role } = await this.requireMember(user, cohortId);

    if (cohort.expiresAt.getTime() < Date.now()) {
      throw new BadRequestException("This cohort has expired — no new messages can be sent");
    }

    const canPost =
      cohort.postingPolicy === "EVERYONE" ||
      user.isAdmin ||
      cohort.ownerId === user.id ||
      role === "ADMIN";
    if (!canPost) {
      throw new ForbiddenException("Only cohort admins can post in this cohort");
    }

    const created = await this.messageRepository.create(cohortId, user.id, input.body);
    return toDto(created);
  }

  /// Auto-generated membership/role-change notice — called by
  /// CohortMembersService, not exposed over HTTP. Best-effort: a cohort
  /// that has already expired can still log the event even though human
  /// posting is locked, since this isn't "new conversation," it's audit
  /// trail for an action that's already happened.
  async logSystemEvent(cohortId: string, actorId: string, body: string): Promise<void> {
    await this.messageRepository.create(cohortId, actorId, body, true);
  }

  private async requireMember(user: RequestingUser, cohortId: string) {
    const cohort = await this.cohortRepository.findById(cohortId);
    if (!cohort) throw new NotFoundException("Cohort not found");
    if (user.isAdmin || cohort.ownerId === user.id) {
      return { cohort, role: cohort.ownerId === user.id ? ("ADMIN" as const) : null };
    }
    const membership = await this.memberRepository.findMembership(cohortId, user.id);
    if (!membership) throw new NotFoundException("Cohort not found");
    return { cohort, role: membership.role };
  }
}

function toDto(message: CohortMessageRecord): CohortMessageDto {
  return {
    id: message.id,
    authorId: message.author.id,
    authorName: message.author.name,
    authorAvatarUrl: message.author.avatarUrl,
    body: message.body,
    isSystem: message.isSystem,
    createdAt: message.createdAt.toISOString(),
  };
}
