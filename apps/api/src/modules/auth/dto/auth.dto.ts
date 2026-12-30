import {
  AuthSessionResponseSchema,
  ForgotPasswordRequestSchema,
  LoginRequestSchema,
  MeResponseSchema,
  RegisterRequestSchema,
  ResetPasswordRequestSchema,
  UpdateProfileRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class RegisterRequestDto extends createZodDto(RegisterRequestSchema) {}
export class LoginRequestDto extends createZodDto(LoginRequestSchema) {}
export class MeResponseDto extends createZodDto(MeResponseSchema) {}
export class AuthSessionResponseDto extends createZodDto(AuthSessionResponseSchema) {}
export class ForgotPasswordRequestDto extends createZodDto(ForgotPasswordRequestSchema) {}
export class ResetPasswordRequestDto extends createZodDto(ResetPasswordRequestSchema) {}
export class UpdateProfileRequestDto extends createZodDto(UpdateProfileRequestSchema) {}
