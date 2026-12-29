import { PlatformSettingsSchema, UpdatePlatformSettingsRequestSchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class PlatformSettingsDto extends createZodDto(PlatformSettingsSchema) {}
export class UpdatePlatformSettingsRequestDto extends createZodDto(
  UpdatePlatformSettingsRequestSchema,
) {}
