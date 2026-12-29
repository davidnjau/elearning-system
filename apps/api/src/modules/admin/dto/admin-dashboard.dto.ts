import { AdminDashboardResponseSchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class AdminDashboardResponseDto extends createZodDto(AdminDashboardResponseSchema) {}
