import {
  CourseCurriculumSchema,
  CourseDetailSchema,
  CourseListQuerySchema,
  CourseListResponseSchema,
  CourseSummarySchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class CourseSummaryDto extends createZodDto(CourseSummarySchema) {}
export class CourseDetailDto extends createZodDto(CourseDetailSchema) {}
export class CourseCurriculumDto extends createZodDto(CourseCurriculumSchema) {}
export class CourseListQueryDto extends createZodDto(CourseListQuerySchema) {}
export class CourseListResponseDto extends createZodDto(CourseListResponseSchema) {}
