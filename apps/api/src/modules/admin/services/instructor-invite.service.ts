import type {
  AcceptInviteRequest,
  AuthSessionResponse,
  InstructorAffiliationType,
  InvitePreview,
  PayoutFrequency,
} from "@centop/contracts";
import { BadRequestException, GoneException, Injectable, NotFoundException } from "@nestjs/common";

import { BcryptPasswordHasher } from "../../auth/domain/password-hasher.js";
import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import { AuthService } from "../../auth/services/auth.service.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { generateInviteToken, hashInviteToken, INVITE_TTL_MS } from "../domain/invite-token.js";
import { AdminInstructorRepository } from "../repositories/admin-instructor.repository.js";
import { InstructorAgreementRepository } from "../repositories/instructor-agreement.repository.js";
import { InstructorInviteRepository } from "../repositories/instructor-invite.repository.js";
import { PartnerRepository } from "../repositories/partner.repository.js";

import { InstructorInviteMailerService } from "./instructor-invite-mailer.service.js";

export interface CreateInviteInput {
  email?: string;
  phone?: string;
  name: string;
  commissionBps: number;
  frequency: PayoutFrequency;
  affiliationType: InstructorAffiliationType;
  partnerId?: string;
  message?: string;
}

@Injectable()
export class InstructorInviteService {
  private readonly passwordHasher = new BcryptPasswordHasher();

  constructor(
    private readonly inviteRepository: InstructorInviteRepository,
    private readonly agreementRepository: InstructorAgreementRepository,
    private readonly adminInstructorRepository: AdminInstructorRepository,
    private readonly partnerRepository: PartnerRepository,
    private readonly userAuthRepository: UserAuthRepository,
    private readonly authService: AuthService,
    private readonly mailer: InstructorInviteMailerService,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async createInvite(invitedById: string, input: CreateInviteInput): Promise<{ id: string }> {
    if (input.partnerId) {
      const partner = await this.partnerRepository.findById(input.partnerId);
      if (!partner) throw new NotFoundException("Partner not found");
    }

    const rawToken = generateInviteToken();
    const invite = await this.inviteRepository.create({
      email: input.email,
      phone: input.phone,
      invitedById,
      name: input.name,
      proposedCommissionBps: input.commissionBps,
      proposedFrequency: input.frequency,
      proposedAffiliationType: input.affiliationType,
      proposedPartnerId: input.partnerId,
      message: input.message,
      tokenHash: hashInviteToken(rawToken),
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    });

    if (invite.email) {
      this.mailer.sendInviteEmail(invite.email, invite.name, rawToken);
    }

    return { id: invite.id };
  }

  async getPreview(token: string): Promise<InvitePreview> {
    const invite = await this.findValidInvite(token);
    const existingUser = invite.email
      ? await this.userAuthRepository.findByEmail(invite.email)
      : null;

    return {
      name: invite.name,
      commissionBps: invite.proposedCommissionBps,
      frequency: invite.proposedFrequency,
      affiliationType: invite.proposedAffiliationType,
      partnerName: invite.proposedPartner?.name ?? null,
      message: invite.message,
      invitedByName: invite.invitedBy.name,
      expiresAt: invite.expiresAt.toISOString(),
      existingAccountEmail: existingUser?.email ?? null,
    };
  }

  async accept(token: string, input: AcceptInviteRequest): Promise<AuthSessionResponse> {
    const invite = await this.findValidInvite(token);

    const existingUser = invite.email
      ? await this.userAuthRepository.findByEmail(invite.email)
      : null;

    let userId: string;
    if (existingUser) {
      await this.userAuthRepository.addRole(existingUser.id, "INSTRUCTOR");
      userId = existingUser.id;
    } else {
      if (!invite.email) {
        throw new BadRequestException("Phone-only invites require an admin to create the account");
      }
      if (!input.password) {
        throw new BadRequestException("A password is required to create your account");
      }
      const passwordHash = await this.passwordHasher.hash(input.password);
      const created = await this.userAuthRepository.createWithRole(
        invite.name,
        invite.email,
        passwordHash,
        "INSTRUCTOR",
      );
      userId = created.id;
    }

    const existingProfile = await this.adminInstructorRepository.findByUserId(userId);
    if (!existingProfile) {
      await this.adminInstructorRepository.createProfile(invite.name, {
        userId,
        status: "ACTIVE",
        affiliationType: invite.proposedAffiliationType,
        partnerId: invite.proposedPartnerId ?? undefined,
      });
      await this.agreementRepository.createAndCloseExisting({
        instructorId: userId,
        commissionBps: invite.proposedCommissionBps,
        payoutFrequency: invite.proposedFrequency,
        effectiveFrom: new Date(),
        createdById: invite.invitedById,
        note: "Initial agreement from accepted invite",
      });

      if (invite.proposedAffiliationType === "PARTNER" && invite.proposedPartnerId) {
        await this.notifyPartnerOfNewInstructor(invite.proposedPartnerId, invite.name);
      }
    }

    await this.inviteRepository.markAccepted(invite.id);

    const sessionUser = await this.userAuthRepository.findById(userId);
    if (!sessionUser) throw new Error(`User ${userId} not found after accepting invite`);
    return this.authService.issueSession(sessionUser);
  }

  private async notifyPartnerOfNewInstructor(
    partnerId: string,
    instructorName: string,
  ): Promise<void> {
    const partner = await this.partnerRepository.findById(partnerId);
    if (!partner?.contactPhone) return;
    await this.sendService.enqueue({
      chatPhone: partner.contactPhone,
      module: "notifications",
      kind: "partner_instructor_added",
      payload: {
        type: "text",
        text: `👋 ${instructorName} has joined ${partner.name}'s instructor roster on CENTOP Academy.`,
      },
    });
  }

  private async findValidInvite(token: string) {
    const invite = await this.inviteRepository.findByTokenHash(hashInviteToken(token));
    if (!invite) throw new NotFoundException("Invite not found");
    if (invite.revokedAt) throw new GoneException("This invite has been revoked");
    if (invite.acceptedAt) throw new GoneException("This invite has already been accepted");
    if (invite.expiresAt < new Date()) throw new GoneException("This invite has expired");
    return invite;
  }
}
