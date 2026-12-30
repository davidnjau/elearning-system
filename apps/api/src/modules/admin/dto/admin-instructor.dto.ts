import {
  AdminInstructorDetailSchema,
  AdminInstructorListQuerySchema,
  AdminInstructorSummarySchema,
  CreateAgreementRequestSchema,
  InstructorAccountSummarySchema,
  InstructorAgreementSchema,
  InviteInstructorRequestSchema,
  MyInstructorAgreementResponseSchema,
  PromoteInstructorRequestSchema,
  UpdateInstructorAffiliationRequestSchema,
  UpdateInstructorStatusRequestSchema,
  UpdateUserDetailsRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class AdminInstructorListQueryDto extends createZodDto(AdminInstructorListQuerySchema) {}
export class InviteInstructorRequestDto extends createZodDto(InviteInstructorRequestSchema) {}
export class PromoteInstructorRequestDto extends createZodDto(PromoteInstructorRequestSchema) {}
export class UpdateInstructorAffiliationRequestDto extends createZodDto(
  UpdateInstructorAffiliationRequestSchema,
) {}
export class UpdateInstructorStatusRequestDto extends createZodDto(
  UpdateInstructorStatusRequestSchema,
) {}
export class UpdateUserDetailsRequestDto extends createZodDto(UpdateUserDetailsRequestSchema) {}
export class CreateAgreementRequestDto extends createZodDto(CreateAgreementRequestSchema) {}
export class AdminInstructorSummaryDto extends createZodDto(AdminInstructorSummarySchema) {}
export class AdminInstructorDetailDto extends createZodDto(AdminInstructorDetailSchema) {}
export class InstructorAgreementDto extends createZodDto(InstructorAgreementSchema) {}
export class MyInstructorAgreementResponseDto extends createZodDto(
  MyInstructorAgreementResponseSchema,
) {}
export class InstructorAccountSummaryDto extends createZodDto(InstructorAccountSummarySchema) {}
