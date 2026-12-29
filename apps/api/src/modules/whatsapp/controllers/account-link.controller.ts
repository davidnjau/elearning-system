import { Body, Controller, Patch, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  CreateLinkTokenResponseDto,
  NotificationPreferenceResponseDto,
  UpdateNotificationPreferenceRequestDto,
} from "../dto/whatsapp.dto.js";
import { AccountLinkService } from "../services/account-link.service.js";

@Controller("me/whatsapp")
@UseGuards(SessionGuard)
export class AccountLinkController {
  constructor(private readonly accountLinkService: AccountLinkService) {}

  @Post("link-token")
  @ApiOperation({
    summary: "Get a wa.me deep link that links the signed-in user's WhatsApp number",
  })
  @ApiOkResponse({ type: CreateLinkTokenResponseDto })
  async createLinkToken(@CurrentUser() user: UserWithRoles): Promise<CreateLinkTokenResponseDto> {
    const result = await this.accountLinkService.createLinkToken(user.id);
    return {
      token: result.token,
      waMeUrl: result.waMeUrl,
      expiresAt: result.expiresAt.toISOString(),
    };
  }

  @Patch("notifications")
  @ApiOperation({ summary: "Mute or unmute WhatsApp reminders/offers for the signed-in user" })
  @ApiOkResponse({ type: NotificationPreferenceResponseDto })
  async setNotificationPreference(
    @CurrentUser() user: UserWithRoles,
    @Body() body: UpdateNotificationPreferenceRequestDto,
  ): Promise<NotificationPreferenceResponseDto> {
    return this.accountLinkService.setNotificationPreference(user.id, body.optedIn);
  }
}
