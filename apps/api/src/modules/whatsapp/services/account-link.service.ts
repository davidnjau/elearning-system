import { BadRequestException, Injectable } from "@nestjs/common";

import { UserAuthRepository } from "../../auth/repositories/user-auth.repository.js";
import {
  generateLinkToken,
  hashLinkToken,
  LINK_TOKEN_TTL_MS,
  validateLinkToken,
} from "../domain/link-token.js";
import { WhatsAppLinkNumberRepository } from "../repositories/whatsapp-link-number.repository.js";
import { WhatsAppLinkTokenRepository } from "../repositories/whatsapp-link-token.repository.js";

export interface LinkTokenResult {
  token: string;
  waMeUrl: string;
  expiresAt: Date;
}

@Injectable()
export class AccountLinkService {
  constructor(
    private readonly linkTokenRepository: WhatsAppLinkTokenRepository,
    private readonly userAuthRepository: UserAuthRepository,
    private readonly linkNumberRepository: WhatsAppLinkNumberRepository,
  ) {}

  /// Called from the already-authenticated /account page — proves "this
  /// browser session already authenticated as this user." The token only
  /// binds a phone once that exact code arrives back as a WhatsApp message
  /// (see ConversationService), which proves the second half: "this phone
  /// sent that code."
  async createLinkToken(userId: string): Promise<LinkTokenResult> {
    const linkNumber = await this.linkNumberRepository.get();
    if (!linkNumber) {
      throw new BadRequestException(
        "WhatsApp isn't set up yet — ask an admin to add the number at /link-whatsapp first.",
      );
    }

    const token = generateLinkToken();
    const expiresAt = new Date(Date.now() + LINK_TOKEN_TTL_MS);
    await this.linkTokenRepository.create(userId, hashLinkToken(token), expiresAt);

    const prefilledText = encodeURIComponent(token);
    return {
      token,
      waMeUrl: `https://wa.me/${linkNumber.number}?text=${prefilledText}`,
      expiresAt,
    };
  }

  /// `phone` must already be normalized digits-only (see domain/phone.ts) —
  /// the caller (ConversationService) normalizes the inbound chat id before
  /// calling this. Returns the linked userId, or throws if the token is
  /// invalid/expired/used, or the phone is already linked to a different
  /// account.
  async consumeLinkToken(rawToken: string, phone: string): Promise<{ userId: string }> {
    const record = await this.linkTokenRepository.findByHash(hashLinkToken(rawToken));
    if (!record)
      throw new BadRequestException("That code isn't valid. Request a new one from /account.");

    const validation = validateLinkToken(record, new Date());
    if (!validation.ok) {
      const reason =
        validation.reason === "used"
          ? "That code has already been used."
          : "That code has expired — request a new one from /account.";
      throw new BadRequestException(reason);
    }

    const existingOwner = await this.userAuthRepository.findByPhone(phone);
    if (existingOwner && existingOwner.id !== record.userId) {
      throw new BadRequestException("This phone number is already linked to a different account.");
    }

    await this.userAuthRepository.setPhone(record.userId, phone);
    await this.linkTokenRepository.markConsumed(record.id);
    return { userId: record.userId };
  }

  /// Self-service mute/unmute — independent of `phone` itself, so muting
  /// never un-links the number, only silences proactive sends to it.
  async setNotificationPreference(userId: string, optedIn: boolean): Promise<{ optedIn: boolean }> {
    await this.userAuthRepository.setWhatsAppOptIn(userId, optedIn);
    return { optedIn };
  }
}
