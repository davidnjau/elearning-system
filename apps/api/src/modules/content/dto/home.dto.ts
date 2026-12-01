import { HomeResponseSchema } from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class HomeResponseDto extends createZodDto(HomeResponseSchema) {}
