import {
  CreateBroadcastRequestSchema,
  CreateLinkTokenResponseSchema,
  WhatsAppBroadcastSchema,
  WhatsAppQrSchema,
  WhatsAppSessionStatusSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class CreateLinkTokenResponseDto extends createZodDto(CreateLinkTokenResponseSchema) {}
export class CreateBroadcastRequestDto extends createZodDto(CreateBroadcastRequestSchema) {}
export class WhatsAppBroadcastDto extends createZodDto(WhatsAppBroadcastSchema) {}
export class WhatsAppSessionStatusDto extends createZodDto(WhatsAppSessionStatusSchema) {}
export class WhatsAppQrDto extends createZodDto(WhatsAppQrSchema) {}
