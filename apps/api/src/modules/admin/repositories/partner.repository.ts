import type { Partner } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";
import { slugify } from "../../studio/domain/slugify.js";

export interface PartnerInputData {
  name: string;
  logoUrl?: string | null;
  brandColor?: string | null;
  signatoryName?: string | null;
  signatoryTitle?: string | null;
  sealUrl?: string | null;
  contactPhone?: string | null;
}

@Injectable()
export class PartnerRepository {
  constructor(private readonly prisma: PrismaService) {}

  list(filter: { isActive?: boolean; search?: string }): Promise<Partner[]> {
    return this.prisma.partner.findMany({
      where: {
        isActive: filter.isActive,
        name: filter.search ? { contains: filter.search, mode: "insensitive" } : undefined,
      },
      orderBy: { name: "asc" },
    });
  }

  findById(id: string): Promise<Partner | null> {
    return this.prisma.partner.findUnique({ where: { id } });
  }

  private async uniqueSlug(name: string): Promise<string> {
    const base = slugify(name);
    let candidate = base;
    let suffix = 2;
    // Small partner list — a loop is simpler and plenty fast, same pattern
    // as StudioCourseRepository.uniqueSlug.
    while (await this.prisma.partner.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${String(suffix)}`;
      suffix += 1;
    }
    return candidate;
  }

  async create(input: PartnerInputData): Promise<Partner> {
    const slug = await this.uniqueSlug(input.name);
    return this.prisma.partner.create({ data: { ...input, slug } });
  }

  update(id: string, input: Partial<PartnerInputData>): Promise<Partner> {
    return this.prisma.partner.update({ where: { id }, data: input });
  }

  setActive(id: string, isActive: boolean): Promise<Partner> {
    return this.prisma.partner.update({ where: { id }, data: { isActive } });
  }
}
