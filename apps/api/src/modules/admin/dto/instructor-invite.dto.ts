import { AcceptInviteRequestSchema, InvitePreviewSchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class InvitePreviewDto extends createZodDto(InvitePreviewSchema) {}
export class AcceptInviteRequestDto extends createZodDto(AcceptInviteRequestSchema) {}
