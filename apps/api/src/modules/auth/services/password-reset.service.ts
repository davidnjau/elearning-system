import { GoneException, Injectable } from "@nestjs/common";

import { BcryptPasswordHasher } from "../domain/password-hasher.js";
import { generateResetToken, hashResetToken, RESET_TOKEN_TTL_MS } from "../domain/reset-token.js";
import { PasswordResetRepository } from "../repositories/password-reset.repository.js";
import { UserAuthRepository } from "../repositories/user-auth.repository.js";

import { PasswordResetMailerService } from "./password-reset-mailer.service.js";

@Injectable()
export class PasswordResetService {
  private readonly passwordHasher = new BcryptPasswordHasher();

  constructor(
    private readonly userAuthRepository: UserAuthRepository,
    private readonly resetRepository: PasswordResetRepository,
    private readonly mailer: PasswordResetMailerService,
  ) {}

  /// Always resolves the same way whether or not the email matches an
  /// account — the caller (controller) returns one generic message either
  /// way, so this never reveals which emails exist.
  async requestReset(email: string): Promise<void> {
    const user = await this.userAuthRepository.findByEmail(email);
    if (!user?.email || !user.passwordHash) return;

    const rawToken = await this.issueTokenForUser(user.id);
    this.mailer.sendResetEmail(user.email, user.name, rawToken);
  }

  /// Mints a reset-password token without requiring an existing
  /// passwordHash (unlike requestReset) — used by the WhatsApp
  /// self-registration flow to send a brand-new account its first
  /// set-password link, over WhatsApp instead of email.
  async issueTokenForUser(userId: string): Promise<string> {
    const rawToken = generateResetToken();
    await this.resetRepository.create({
      userId,
      tokenHash: hashResetToken(rawToken),
      expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
    });
    return rawToken;
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const record = await this.resetRepository.findByTokenHash(hashResetToken(token));
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new GoneException("This reset link is invalid or has expired");
    }

    const passwordHash = await this.passwordHasher.hash(newPassword);
    await this.userAuthRepository.updatePassword(record.userId, passwordHash);
    await this.resetRepository.markUsed(record.id);
  }
}
