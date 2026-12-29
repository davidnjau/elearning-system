import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const SINGLETON_ID = "singleton";
const DEFAULT_NAME = "CENTOP ACADEMY";

export interface PlatformSettingsInfo {
  name: string;
  logoUrl: string | null;
}

@Injectable()
export class PlatformSettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<PlatformSettingsInfo> {
    const row = await this.prisma.platformSettings.findUnique({ where: { id: SINGLETON_ID } });
    return row ? { name: row.name, logoUrl: row.logoUrl } : { name: DEFAULT_NAME, logoUrl: null };
  }

  async set(data: { name?: string; logoUrl?: string | null }): Promise<PlatformSettingsInfo> {
    const current = await this.get();
    const row = await this.prisma.platformSettings.upsert({
      where: { id: SINGLETON_ID },
      create: {
        id: SINGLETON_ID,
        name: data.name ?? current.name,
        logoUrl: data.logoUrl ?? current.logoUrl,
      },
      update: {
        name: data.name,
        logoUrl: data.logoUrl,
      },
    });
    return { name: row.name, logoUrl: row.logoUrl };
  }
}
