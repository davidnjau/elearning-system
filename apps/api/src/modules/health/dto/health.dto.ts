import { HealthResponseSchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class HealthResponseDto extends createZodDto(HealthResponseSchema) {}
