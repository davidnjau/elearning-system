import type {
  ApprovePartnershipApplicationRequest,
  PartnershipApplication,
  SubmitPartnershipApplicationRequest,
} from "@centop/contracts";
import type { PartnershipApplication as PartnershipApplicationRecord } from "@centop/db";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { InstructorInviteService } from "../../admin/services/instructor-invite.service.js";
import { PartnersService } from "../../admin/services/partners.service.js";
import { normalizePhone } from "../../whatsapp/domain/phone.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { PartnershipApplicationRepository } from "../repositories/partnership-application.repository.js";

@Injectable()
export class PartnershipApplicationService {
  constructor(
    private readonly applicationRepository: PartnershipApplicationRepository,
    private readonly instructorInviteService: InstructorInviteService,
    private readonly partnersService: PartnersService,
    private readonly sendService: WhatsAppSendService,
  ) {}

  async submit(input: SubmitPartnershipApplicationRequest): Promise<{ id: string }> {
    const phone = input.phone ? (normalizePhone(input.phone) ?? undefined) : undefined;
    if (input.phone && !phone) throw new BadRequestException("Enter a valid phone number.");

    const created = await this.applicationRepository.create({
      applicantType: input.applicantType,
      fullName: input.fullName,
      email: input.email,
      phone,
      location: input.location,
      linkedinOrWebsite: input.linkedinOrWebsite,
      background: input.background,
      organisationName: input.organisationName,
      expertiseAreas: input.expertiseAreas,
      experienceExamples: input.experienceExamples,
      timeCommitment: input.timeCommitment,
      motivation: input.motivation,
      additionalInfo: input.additionalInfo,
    });
    return { id: created.id };
  }

  async list(filter: {
    status: "PENDING" | "APPROVED" | "REJECTED";
    search?: string;
  }): Promise<PartnershipApplication[]> {
    const records = await this.applicationRepository.list(filter);
    return records.map(toDto);
  }

  async approve(
    id: string,
    adminUserId: string,
    input: ApprovePartnershipApplicationRequest,
  ): Promise<PartnershipApplication> {
    const application = await this.requirePending(id);

    let partnerId: string | undefined;
    if (application.applicantType === "PARTNER_ORGANISATION") {
      if (input.createNewPartner) {
        if (!application.organisationName) {
          throw new BadRequestException(
            "Application has no organisation name to create a partner from",
          );
        }
        const partner = await this.partnersService.create({
          name: application.organisationName,
          contactPhone: application.phone,
        });
        partnerId = partner.id;
      } else {
        if (!input.partnerId) {
          throw new BadRequestException("Select an existing partner or choose to create a new one");
        }
        partnerId = input.partnerId;
      }
    } else if (input.partnerId || input.createNewPartner) {
      throw new BadRequestException(
        "partnerId/createNewPartner only apply to PARTNER_ORGANISATION applications",
      );
    }

    await this.instructorInviteService.createInvite(adminUserId, {
      email: application.email ?? undefined,
      phone: application.phone ?? undefined,
      name: application.fullName,
      commissionBps: input.commissionBps,
      frequency: input.frequency,
      affiliationType:
        application.applicantType === "PARTNER_ORGANISATION" ? "PARTNER" : "INDIVIDUAL",
      partnerId,
      message: "Your partnership application with CENTOP Academy was approved — welcome aboard!",
    });

    const decided = await this.applicationRepository.decide(id, "APPROVED", adminUserId, undefined);
    await this.notifyApplicant(
      decided,
      "🎉 Good news — your partnership application with CENTOP Academy has been approved! Check your email/WhatsApp for the invite to finish setting up your account.",
    );
    return toDto(decided);
  }

  async reject(id: string, adminUserId: string, note: string): Promise<PartnershipApplication> {
    await this.requirePending(id);
    const decided = await this.applicationRepository.decide(id, "REJECTED", adminUserId, note);
    await this.notifyApplicant(
      decided,
      `We're unable to move forward with your CENTOP Academy partnership application right now. Reason: ${note}`,
    );
    return toDto(decided);
  }

  private async requirePending(id: string): Promise<PartnershipApplicationRecord> {
    const application = await this.applicationRepository.findById(id);
    if (!application) throw new NotFoundException("Application not found");
    if (application.status !== "PENDING") {
      throw new BadRequestException("This application has already been decided");
    }
    return application;
  }

  private async notifyApplicant(
    application: PartnershipApplicationRecord,
    text: string,
  ): Promise<void> {
    if (!application.phone) return;
    await this.sendService.enqueue({
      chatPhone: `${application.phone}@c.us`,
      module: "notifications",
      kind: "partnership_application_decided",
      payload: { type: "text", text },
    });
  }
}

function toDto(record: PartnershipApplicationRecord): PartnershipApplication {
  return {
    id: record.id,
    applicantType: record.applicantType,
    fullName: record.fullName,
    email: record.email,
    phone: record.phone,
    location: record.location,
    linkedinOrWebsite: record.linkedinOrWebsite,
    background: record.background,
    organisationName: record.organisationName,
    expertiseAreas: record.expertiseAreas,
    experienceExamples: record.experienceExamples,
    timeCommitment: record.timeCommitment as PartnershipApplication["timeCommitment"],
    motivation: record.motivation,
    additionalInfo: record.additionalInfo,
    status: record.status,
    decisionNote: record.decisionNote,
    createdAt: record.createdAt.toISOString(),
  };
}
