import {
  CreateBroadcastRequestSchema,
  CreateLinkTokenResponseSchema,
  NotificationPreferenceResponseSchema,
  SetWhatsAppLinkNumberRequestSchema,
  UpdateNotificationPreferenceRequestSchema,
  WhatsAppBroadcastSchema,
  WhatsAppLinkNumberSchema,
  WhatsAppQrSchema,
  WhatsAppSessionStatusSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class CreateLinkTokenResponseDto extends createZodDto(CreateLinkTokenResponseSchema) {}
export class UpdateNotificationPreferenceRequestDto extends createZodDto(
  UpdateNotificationPreferenceRequestSchema,
) {}
export class NotificationPreferenceResponseDto extends createZodDto(
  NotificationPreferenceResponseSchema,
) {}
export class CreateBroadcastRequestDto extends createZodDto(CreateBroadcastRequestSchema) {}
export class WhatsAppBroadcastDto extends createZodDto(WhatsAppBroadcastSchema) {}
export class WhatsAppSessionStatusDto extends createZodDto(WhatsAppSessionStatusSchema) {}
export class WhatsAppQrDto extends createZodDto(WhatsAppQrSchema) {}
export class WhatsAppLinkNumberDto extends createZodDto(WhatsAppLinkNumberSchema) {}
export class SetWhatsAppLinkNumberRequestDto extends createZodDto(
  SetWhatsAppLinkNumberRequestSchema,
) {}
