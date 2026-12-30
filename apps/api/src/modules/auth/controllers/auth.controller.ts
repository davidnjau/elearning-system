import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentToken } from "../decorators/current-token.decorator.js";
import { CurrentUser } from "../decorators/current-user.decorator.js";
import {
  AuthSessionResponseDto,
  ForgotPasswordRequestDto,
  LoginRequestDto,
  MeResponseDto,
  RegisterRequestDto,
  ResetPasswordRequestDto,
  UpdateProfileRequestDto,
} from "../dto/auth.dto.js";
import { SessionGuard } from "../guards/session.guard.js";
import type { UserWithRoles } from "../repositories/user-auth.repository.js";
import { AuthService } from "../services/auth.service.js";
import { PasswordResetService } from "../services/password-reset.service.js";

@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly passwordResetService: PasswordResetService,
  ) {}

  @Post("register")
  @ApiOperation({ summary: "Create a learner account" })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  async register(@Body() body: RegisterRequestDto): Promise<AuthSessionResponseDto> {
    return this.authService.register(body.name, body.email, body.password, body.phone);
  }

  @Post("login")
  @ApiOperation({ summary: "Sign in with email + password" })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  async login(@Body() body: LoginRequestDto): Promise<AuthSessionResponseDto> {
    return this.authService.login(body.email, body.password);
  }

  @Post("logout")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Invalidate the current session" })
  async logout(@CurrentToken() token: string): Promise<{ loggedOut: true }> {
    await this.authService.logout(token);
    return { loggedOut: true };
  }

  @Get("me")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Get the signed-in user" })
  @ApiOkResponse({ type: MeResponseDto })
  me(@CurrentUser() user: UserWithRoles): MeResponseDto {
    return this.authService.toMeResponse(user);
  }

  @Patch("me")
  @UseGuards(SessionGuard)
  @ApiOperation({ summary: "Update the signed-in user's own profile" })
  @ApiOkResponse({ type: MeResponseDto })
  updateProfile(
    @CurrentUser() user: UserWithRoles,
    @Body() body: UpdateProfileRequestDto,
  ): Promise<MeResponseDto> {
    return this.authService.updateProfile(user.id, body);
  }

  @Post("forgot-password")
  @ApiOperation({ summary: "Request a password reset email" })
  async forgotPassword(@Body() body: ForgotPasswordRequestDto): Promise<{ ok: true }> {
    await this.passwordResetService.requestReset(body.email);
    return { ok: true };
  }

  @Post("reset-password")
  @ApiOperation({ summary: "Set a new password using a reset token" })
  async resetPassword(@Body() body: ResetPasswordRequestDto): Promise<{ ok: true }> {
    await this.passwordResetService.resetPassword(body.token, body.newPassword);
    return { ok: true };
  }
}
