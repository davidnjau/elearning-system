import {
  AdminPartnershipApplicationListQuerySchema,
  ApprovePartnershipApplicationRequestSchema,
  PartnershipApplicationSchema,
  RejectPartnershipApplicationRequestSchema,
  SubmitPartnershipApplicationRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class SubmitPartnershipApplicationRequestDto extends createZodDto(
  SubmitPartnershipApplicationRequestSchema,
) {}
export class PartnershipApplicationDto extends createZodDto(PartnershipApplicationSchema) {}
export class AdminPartnershipApplicationListQueryDto extends createZodDto(
  AdminPartnershipApplicationListQuerySchema,
) {}
export class ApprovePartnershipApplicationRequestDto extends createZodDto(
  ApprovePartnershipApplicationRequestSchema,
) {}
export class RejectPartnershipApplicationRequestDto extends createZodDto(
  RejectPartnershipApplicationRequestSchema,
) {}
