import {
  AccountSummarySchema,
  CertificateStatusResponseSchema,
  CourseOutlineSchema,
  CreateUnlockRequestSchema,
  DashboardResponseSchema,
  DecideRequestSchema,
  EnrollResponseSchema,
  SaveLessonNoteRequestSchema,
  StartQuizAttemptResponseSchema,
  SubmitQuizAttemptRequestSchema,
  SubmitQuizAttemptResponseSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class EnrollResponseDto extends createZodDto(EnrollResponseSchema) {}
export class CourseOutlineDto extends createZodDto(CourseOutlineSchema) {}
export class SaveLessonNoteRequestDto extends createZodDto(SaveLessonNoteRequestSchema) {}
export class DashboardResponseDto extends createZodDto(DashboardResponseSchema) {}
export class AccountSummaryDto extends createZodDto(AccountSummarySchema) {}
export class StartQuizAttemptResponseDto extends createZodDto(StartQuizAttemptResponseSchema) {}
export class SubmitQuizAttemptRequestDto extends createZodDto(SubmitQuizAttemptRequestSchema) {}
export class SubmitQuizAttemptResponseDto extends createZodDto(SubmitQuizAttemptResponseSchema) {}
export class CreateUnlockRequestDto extends createZodDto(CreateUnlockRequestSchema) {}
export class DecideRequestDto extends createZodDto(DecideRequestSchema) {}
export class CertificateStatusResponseDto extends createZodDto(CertificateStatusResponseSchema) {}
