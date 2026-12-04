import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { AuthSessionResponseDto } from "../../auth/dto/auth.dto.js";
import { AcceptInviteRequestDto, InvitePreviewDto } from "../dto/instructor-invite.dto.js";
import { InstructorInviteService } from "../services/instructor-invite.service.js";

/// Public by design — the token in the URL IS the authentication. No
/// SessionGuard/RolesGuard here, same reasoning as the newsletter confirm
/// endpoint (a possession-of-token check, not a role check).
@Controller("instructor-invites")
export class InstructorInvitesController {
  constructor(private readonly instructorInviteService: InstructorInviteService) {}

  @Get(":token")
  @ApiOperation({ summary: "Preview an instructor invite before accepting it" })
  @ApiOkResponse({ type: InvitePreviewDto })
  preview(@Param("token") token: string): Promise<InvitePreviewDto> {
    return this.instructorInviteService.getPreview(token);
  }

  @Post(":token/accept")
  @ApiOperation({ summary: "Accept an instructor invite and sign in" })
  @ApiOkResponse({ type: AuthSessionResponseDto })
  accept(
    @Param("token") token: string,
    @Body() body: AcceptInviteRequestDto,
  ): Promise<AuthSessionResponseDto> {
    return this.instructorInviteService.accept(token, body);
  }
}
