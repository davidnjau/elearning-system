import {
  PartnerInputSchema,
  PartnerListQuerySchema,
  PartnerSchema,
  PartnerStatusInputSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class PartnerDto extends createZodDto(PartnerSchema) {}
export class PartnerInputDto extends createZodDto(PartnerInputSchema) {}
export class PartnerListQueryDto extends createZodDto(PartnerListQuerySchema) {}
export class PartnerStatusInputDto extends createZodDto(PartnerStatusInputSchema) {}
