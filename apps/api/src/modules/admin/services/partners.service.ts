import type { Partner, PartnerInput } from "@centop/contracts";
import type { Partner as PartnerRecord } from "@centop/db";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { normalizePhone } from "../../whatsapp/domain/phone.js";
import { PartnerRepository } from "../repositories/partner.repository.js";

@Injectable()
export class PartnersService {
  constructor(private readonly partnerRepository: PartnerRepository) {}

  async list(filter: { isActive?: boolean; search?: string }): Promise<Partner[]> {
    const partners = await this.partnerRepository.list(filter);
    return partners.map(toPartner);
  }

  async getById(id: string): Promise<Partner> {
    const partner = await this.partnerRepository.findById(id);
    if (!partner) throw new NotFoundException("Partner not found");
    return toPartner(partner);
  }

  async create(input: PartnerInput): Promise<Partner> {
    const partner = await this.partnerRepository.create({
      ...input,
      contactPhone: this.normalizeContactPhone(input.contactPhone),
    });
    return toPartner(partner);
  }

  async update(id: string, input: Partial<PartnerInput>): Promise<Partner> {
    await this.getById(id);
    const partner = await this.partnerRepository.update(id, {
      ...input,
      ...(input.contactPhone !== undefined && {
        contactPhone: this.normalizeContactPhone(input.contactPhone),
      }),
    });
    return toPartner(partner);
  }

  private normalizeContactPhone(phone: string | null | undefined): string | null {
    if (!phone) return null;
    const normalized = normalizePhone(phone);
    if (!normalized) throw new BadRequestException("Enter a valid contact phone number.");
    return normalized;
  }

  async setActive(id: string, isActive: boolean): Promise<Partner> {
    await this.getById(id);
    const partner = await this.partnerRepository.setActive(id, isActive);
    return toPartner(partner);
  }
}

function toPartner(partner: PartnerRecord): Partner {
  return {
    id: partner.id,
    slug: partner.slug,
    name: partner.name,
    logoUrl: partner.logoUrl,
    brandColor: partner.brandColor,
    signatoryName: partner.signatoryName,
    signatoryTitle: partner.signatoryTitle,
    sealUrl: partner.sealUrl,
    contactPhone: partner.contactPhone,
    isActive: partner.isActive,
    createdAt: partner.createdAt.toISOString(),
    updatedAt: partner.updatedAt.toISOString(),
  };
}
