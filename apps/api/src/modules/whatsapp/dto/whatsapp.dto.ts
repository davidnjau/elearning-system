import {
  CreateBroadcastRequestSchema,
  CreateLinkTokenResponseSchema,
  WhatsAppBroadcastSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class CreateLinkTokenResponseDto extends createZodDto(CreateLinkTokenResponseSchema) {}
export class CreateBroadcastRequestDto extends createZodDto(CreateBroadcastRequestSchema) {}
export class WhatsAppBroadcastDto extends createZodDto(WhatsAppBroadcastSchema) {}
