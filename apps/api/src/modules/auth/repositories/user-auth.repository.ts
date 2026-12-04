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

  createLearner(name: string, email: string, passwordHash: string): Promise<UserWithRoles> {
    return this.createWithRole(name, email, passwordHash, "LEARNER");
  }

  /// Used by the admin instructor-invite accept flow to create a brand-new
  /// account directly with the INSTRUCTOR role (no separate "learner first"
  /// step), and by self-serve registration (via createLearner above).
  createWithRole(
    name: string,
    email: string,
    passwordHash: string | null,
    role: UserRoleType,
  ): Promise<UserWithRoles> {
    return this.prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        roles: { create: { role } },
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
}
