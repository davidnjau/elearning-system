import { DEFAULT_HOME_CONTENT, type HomeContent } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

const SINGLETON_ID = "singleton";
const DEFAULT_NAME = "CENTOP ACADEMY";

export interface PlatformSettingsInfo {
  name: string;
  logoUrl: string | null;
  homeContent: HomeContent;
  mpesaPaybillNumber: string | null;
}

@Injectable()
export class PlatformSettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async get(): Promise<PlatformSettingsInfo> {
    const row = await this.prisma.platformSettings.findUnique({ where: { id: SINGLETON_ID } });
    if (!row) {
      return {
        name: DEFAULT_NAME,
        logoUrl: null,
        homeContent: DEFAULT_HOME_CONTENT,
        mpesaPaybillNumber: null,
      };
    }
    return {
      name: row.name,
      logoUrl: row.logoUrl,
      // Stored homeContent is only ever written through the admin PUT
      // endpoint, which validates the full HomeContentSchema — so when
      // present it's already a complete, valid object, not a partial one.
      homeContent: (row.homeContent as HomeContent | null) ?? DEFAULT_HOME_CONTENT,
      mpesaPaybillNumber: row.mpesaPaybillNumber,
    };
  }

  async set(data: {
    name?: string;
    logoUrl?: string | null;
    homeContent?: HomeContent;
    mpesaPaybillNumber?: string | null;
  }): Promise<PlatformSettingsInfo> {
    const current = await this.get();
    const row = await this.prisma.platformSettings.upsert({
      where: { id: SINGLETON_ID },
      create: {
        id: SINGLETON_ID,
        name: data.name ?? current.name,
        logoUrl: data.logoUrl ?? current.logoUrl,
        homeContent: data.homeContent ?? current.homeContent,
        mpesaPaybillNumber: data.mpesaPaybillNumber ?? current.mpesaPaybillNumber,
      },
      update: {
        name: data.name,
        logoUrl: data.logoUrl,
        homeContent: data.homeContent,
        mpesaPaybillNumber: data.mpesaPaybillNumber,
      },
    });
    return {
      name: row.name,
      logoUrl: row.logoUrl,
      homeContent: (row.homeContent as HomeContent | null) ?? DEFAULT_HOME_CONTENT,
      mpesaPaybillNumber: row.mpesaPaybillNumber,
    };
  }
}
