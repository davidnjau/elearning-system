import { AdminFinanceSummarySchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class AdminFinanceSummaryDto extends createZodDto(AdminFinanceSummarySchema) {}
