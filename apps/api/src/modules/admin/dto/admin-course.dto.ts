import {
  AdminCourseListQuerySchema,
  AdminCourseSummarySchema,
  UpdateCourseFeaturedRequestSchema,
  UpdateCourseStatusRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class AdminCourseListQueryDto extends createZodDto(AdminCourseListQuerySchema) {}
export class AdminCourseSummaryDto extends createZodDto(AdminCourseSummarySchema) {}
export class UpdateCourseStatusRequestDto extends createZodDto(UpdateCourseStatusRequestSchema) {}
export class UpdateCourseFeaturedRequestDto extends createZodDto(
  UpdateCourseFeaturedRequestSchema,
) {}
