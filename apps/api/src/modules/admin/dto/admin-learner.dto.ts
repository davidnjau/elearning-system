import {
  AdminLearnerDetailSchema,
  AdminLearnerListQuerySchema,
  AdminLearnerSummarySchema,
  UpdateLearnerStatusRequestSchema,
  UpdateUserDetailsRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class AdminLearnerListQueryDto extends createZodDto(AdminLearnerListQuerySchema) {}
export class AdminLearnerSummaryDto extends createZodDto(AdminLearnerSummarySchema) {}
export class AdminLearnerDetailDto extends createZodDto(AdminLearnerDetailSchema) {}
export class UpdateLearnerStatusRequestDto extends createZodDto(UpdateLearnerStatusRequestSchema) {}
export class UpdateLearnerDetailsRequestDto extends createZodDto(UpdateUserDetailsRequestSchema) {}
