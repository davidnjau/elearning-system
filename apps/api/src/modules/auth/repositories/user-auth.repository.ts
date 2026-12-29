import type { Prisma, UserRoleType } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const userWithRolesInclude = {
  roles: true,
  instructorProfile: true,
} satisfies Prisma.UserInclude;

export type UserWithRoles = Prisma.UserGetPayload<{ include: typeof userWithRolesInclude }>;

@Injectable()
export class UserAuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<UserWithRoles | null> {
    return this.prisma.user.findUnique({ where: { email }, include: userWithRolesInclude });
  }

  findById(id: string): Promise<UserWithRoles | null> {
    return this.prisma.user.findUnique({ where: { id }, include: userWithRolesInclude });
  }

  findByPhone(phone: string): Promise<UserWithRoles | null> {
    return this.prisma.user.findUnique({ where: { phone }, include: userWithRolesInclude });
  }

  setPhone(userId: string, phone: string): Promise<UserWithRoles> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { phone, whatsappOptedInAt: new Date() },
      include: userWithRolesInclude,
    });
  }

  /// Opt-in/opt-out of proactive WhatsApp sends — independent of `phone`
  /// being linked, so STOP never un-links the account, only silences it.
  setWhatsAppOptIn(userId: string, optedIn: boolean): Promise<UserWithRoles> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { whatsappOptedInAt: optedIn ? new Date() : null },
      include: userWithRolesInclude,
    });
  }

  createLearner(
    name: string,
    email: string,
    passwordHash: string,
    phone?: string,
  ): Promise<UserWithRoles> {
    return this.createWithRole(name, email, passwordHash, "LEARNER", phone);
  }

  /// Used by the admin instructor-invite accept flow to create a brand-new
  /// account directly with the INSTRUCTOR role (no separate "learner first"
  /// step), and by self-serve registration (via createLearner above).
  createWithRole(
    name: string,
    email: string,
    passwordHash: string | null,
    role: UserRoleType,
    phone?: string,
  ): Promise<UserWithRoles> {
    return this.prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        roles: { create: { role } },
        ...(phone && { phone, whatsappOptedInAt: new Date() }),
      },
      include: userWithRolesInclude,
    });
  }

  /// Adds a role to an already-existing account (e.g. promoting a learner
  /// to also be an instructor) — a no-op if the user already holds it,
  /// consistent with CLAUDE.md's "one session, multiple roles" rule.
  async addRole(userId: string, role: UserRoleType): Promise<UserWithRoles> {
    await this.prisma.userRole.upsert({
      where: { userId_role: { userId, role } },
      create: { userId, role },
      update: {},
    });
    const user = await this.findById(userId);
    if (!user) throw new Error(`User ${userId} not found after addRole`);
    return user;
  }

  /// Admin-driven profile edits (instructor/learner detail pages) — an
  /// admin-trusted write, unlike the learner-facing phone link flow, which
  /// is why it skips the WhatsApp code-proof step entirely. Still has to
  /// keep whatsappOptedInAt consistent with every other phone-setting path
  /// (setPhone, createWithRole) — otherwise an admin-entered phone number
  /// never opts in, and broadcasts silently skip that user despite them
  /// having a phone on file.
  updateProfile(
    userId: string,
    data: { name?: string; email?: string; phone?: string | null; avatarUrl?: string },
  ): Promise<UserWithRoles> {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        avatarUrl: data.avatarUrl,
        ...(data.phone !== undefined && { whatsappOptedInAt: data.phone ? new Date() : null }),
      },
      include: userWithRolesInclude,
    });
  }

  updatePassword(userId: string, passwordHash: string): Promise<void> {
    return this.prisma.user
      .update({ where: { id: userId }, data: { passwordHash } })
      .then(() => undefined);
  }
}
