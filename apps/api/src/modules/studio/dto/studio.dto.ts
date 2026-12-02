import {
  ApprovalsInboxResponseSchema,
  DecideRequestSchema,
  StudioCourseInputSchema,
  StudioCourseSchema,
  StudioCreateCourseRequestSchema,
  StudioCurriculumInputSchema,
  StudioLessonPatchSchema,
  StudioModulePatchSchema,
  StudioValidationIssueSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class StudioCreateCourseRequestDto extends createZodDto(StudioCreateCourseRequestSchema) {}
export class StudioCurriculumInputDto extends createZodDto(StudioCurriculumInputSchema) {}
export class StudioSettingsRequestDto extends createZodDto(StudioCourseInputSchema) {}
export class StudioCourseDto extends createZodDto(StudioCourseSchema) {}
export class StudioLessonPatchDto extends createZodDto(StudioLessonPatchSchema) {}
export class StudioModulePatchDto extends createZodDto(StudioModulePatchSchema) {}
export class StudioValidationIssueDto extends createZodDto(StudioValidationIssueSchema) {}
export class ApprovalsInboxResponseDto extends createZodDto(ApprovalsInboxResponseSchema) {}
export class DecideApprovalRequestDto extends createZodDto(DecideRequestSchema) {}
