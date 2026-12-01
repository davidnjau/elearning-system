import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export interface SiteStats {
  learners: number;
  publishedCourses: number;
  certificates: number;
  countries: number;
}

@Injectable()
export class StatsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(): Promise<SiteStats> {
    const [learners, publishedCourses, countryRows] = await Promise.all([
      this.prisma.userRole.count({ where: { role: "LEARNER" } }),
      this.prisma.course.count({ where: { status: "PUBLISHED", deletedAt: null } }),
      this.prisma.user.findMany({
        where: { country: { not: null } },
        select: { country: true },
        distinct: ["country"],
      }),
    ]);

    return {
      learners,
      publishedCourses,
      // Honest 0 — no Certificate table exists until Phase 5. Never faked.
      certificates: 0,
      countries: countryRows.length,
    };
  }
}
