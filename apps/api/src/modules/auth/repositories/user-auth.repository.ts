import type { Prisma } from "@centop/db";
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

  /// Self-serve registration always creates a LEARNER — instructor accounts
  /// are seed-only for this task (see the implementation plan).
  async createLearner(name: string, email: string, passwordHash: string): Promise<UserWithRoles> {
    const user = await this.prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        roles: { create: { role: "LEARNER" } },
      },
      include: userWithRolesInclude,
    });
    return user;
  }
}
