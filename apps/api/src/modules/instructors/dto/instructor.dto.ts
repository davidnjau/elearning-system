import { InstructorProfileSchema, InstructorSummarySchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class InstructorSummaryDto extends createZodDto(InstructorSummarySchema) {}
export class InstructorProfileDto extends createZodDto(InstructorProfileSchema) {}
