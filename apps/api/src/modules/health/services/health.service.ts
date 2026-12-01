import type { HealthResponse } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthResponse> {
    let dbConnected = true;
    try {
      await this.prisma.$queryRaw`SELECT 1`;
    } catch {
      dbConnected = false;
    }

    return {
      status: dbConnected ? "ok" : "error",
      timestamp: new Date().toISOString(),
      dbConnected,
    };
  }
}
