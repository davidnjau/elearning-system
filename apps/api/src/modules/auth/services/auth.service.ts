import type { AuthSessionResponse, MeResponse } from "@centop/contracts";
import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";

import { normalizePhone } from "../../whatsapp/domain/phone.js";
import { BcryptPasswordHasher } from "../domain/password-hasher.js";
import { generateSessionToken, hashSessionToken, SESSION_TTL_MS } from "../domain/session-token.js";
import { SessionRepository } from "../repositories/session.repository.js";
import type { UserWithRoles } from "../repositories/user-auth.repository.js";
import { UserAuthRepository } from "../repositories/user-auth.repository.js";

@Injectable()
export class AuthService {
  private readonly passwordHasher = new BcryptPasswordHasher();

  constructor(
    private readonly userAuthRepository: UserAuthRepository,
    private readonly sessionRepository: SessionRepository,
  ) {}

  async register(
    name: string,
    email: string,
    password: string,
    phone?: string,
  ): Promise<AuthSessionResponse> {
    const existing = await this.userAuthRepository.findByEmail(email);
    if (existing) {
      throw new ConflictException("An account with this email already exists");
    }

    const normalizedPhone = phone ? normalizePhone(phone) : null;
    if (phone && !normalizedPhone) {
      throw new ConflictException("Enter a valid phone number, or leave it blank.");
    }
    if (normalizedPhone && (await this.userAuthRepository.findByPhone(normalizedPhone))) {
      throw new ConflictException("An account with this phone number already exists");
    }

    const passwordHash = await this.passwordHasher.hash(password);
    const user = await this.userAuthRepository.createLearner(
      name,
      email,
      passwordHash,
      normalizedPhone ?? undefined,
    );
    return this.issueSession(user);
  }

  async login(email: string, password: string): Promise<AuthSessionResponse> {
    const user = await this.userAuthRepository.findByEmail(email);
    if (!user?.passwordHash || !(await this.passwordHasher.verify(password, user.passwordHash))) {
      throw new UnauthorizedException("Invalid email or password");
    }
    if (user.deletedAt) {
      throw new UnauthorizedException("This account has been suspended");
    }
    return this.issueSession(user);
  }

  async updateProfile(
    userId: string,
    input: { name?: string; email?: string; phone?: string | null },
  ): Promise<MeResponse> {
    const current = await this.userAuthRepository.findById(userId);
    if (!current) throw new UnauthorizedException("User not found");

    if (input.email && input.email !== current.email) {
      const existing = await this.userAuthRepository.findByEmail(input.email);
      if (existing && existing.id !== userId) {
        throw new ConflictException("Another account already uses this email");
      }
    }

    let normalizedPhone: string | null | undefined;
    if (input.phone === null) {
      normalizedPhone = null;
    } else if (input.phone) {
      normalizedPhone = normalizePhone(input.phone) ?? undefined;
      if (!normalizedPhone) {
        throw new ConflictException("Enter a valid phone number, or leave it blank.");
      }
      if (normalizedPhone !== current.phone) {
        const existing = await this.userAuthRepository.findByPhone(normalizedPhone);
        if (existing && existing.id !== userId) {
          throw new ConflictException("Another account already uses this phone number");
        }
      }
    }

    const updated = await this.userAuthRepository.updateProfile(userId, {
      name: input.name,
      email: input.email,
      phone: normalizedPhone,
    });
    return this.toMeResponse(updated);
  }

  async logout(token: string): Promise<void> {
    await this.sessionRepository.deleteByTokenHash(hashSessionToken(token));
  }

  async resolveUser(token: string): Promise<UserWithRoles | null> {
    const session = await this.sessionRepository.findByTokenHash(hashSessionToken(token));
    if (!session || session.expiresAt < new Date()) return null;
    const user = await this.userAuthRepository.findById(session.userId);
    return user && !user.deletedAt ? user : null;
  }

  toMeResponse(user: UserWithRoles): MeResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      roles: user.roles.map((role) => role.role),
      instructorSlug: user.instructorProfile?.slug ?? null,
      phone: user.phone,
      whatsappOptedIn: Boolean(user.whatsappOptedInAt),
    };
  }

  /// Public so the admin instructor-invite accept flow can log a newly
  /// created/promoted instructor straight in, without going through
  /// register()/login() with a fake credential round trip.
  async issueSession(user: UserWithRoles): Promise<AuthSessionResponse> {
    const token = generateSessionToken();
    await this.sessionRepository.create(
      user.id,
      hashSessionToken(token),
      new Date(Date.now() + SESSION_TTL_MS),
    );
    return { token, user: this.toMeResponse(user) };
  }
}
