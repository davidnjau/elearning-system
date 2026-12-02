import {
  AuthSessionResponseSchema,
  LoginRequestSchema,
  MeResponseSchema,
  RegisterRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class RegisterRequestDto extends createZodDto(RegisterRequestSchema) {}
export class LoginRequestDto extends createZodDto(LoginRequestSchema) {}
export class MeResponseDto extends createZodDto(MeResponseSchema) {}
export class AuthSessionResponseDto extends createZodDto(AuthSessionResponseSchema) {}
