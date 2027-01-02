import {
  AddCohortMemberRequestSchema,
  CohortMemberSchema,
  CohortMessagePageSchema,
  CohortMessageSchema,
  CohortMessagesQuerySchema,
  CohortSummarySchema,
  CreateCohortRequestSchema,
  SendCohortMessageRequestSchema,
  UpdateCohortMemberRoleRequestSchema,
  UpdateCohortRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class CreateCohortRequestDto extends createZodDto(CreateCohortRequestSchema) {}
export class UpdateCohortRequestDto extends createZodDto(UpdateCohortRequestSchema) {}
export class CohortSummaryDto extends createZodDto(CohortSummarySchema) {}
export class CohortMemberDto extends createZodDto(CohortMemberSchema) {}
export class AddCohortMemberRequestDto extends createZodDto(AddCohortMemberRequestSchema) {}
export class UpdateCohortMemberRoleRequestDto extends createZodDto(
  UpdateCohortMemberRoleRequestSchema,
) {}
export class CohortMessageDto extends createZodDto(CohortMessageSchema) {}
export class CohortMessagesQueryDto extends createZodDto(CohortMessagesQuerySchema) {}
export class CohortMessagePageDto extends createZodDto(CohortMessagePageSchema) {}
export class SendCohortMessageRequestDto extends createZodDto(SendCohortMessageRequestSchema) {}
