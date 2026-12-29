import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { CreateBroadcastRequestDto, WhatsAppBroadcastDto } from "../dto/whatsapp.dto.js";
import { BroadcastService } from "../services/broadcast.service.js";

@Controller("admin/whatsapp/broadcasts")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminBroadcastController {
  constructor(private readonly broadcastService: BroadcastService) {}

  @Get()
  @ApiOperation({ summary: "List WhatsApp broadcasts" })
  @ApiOkResponse({ type: WhatsAppBroadcastDto, isArray: true })
  list(): Promise<WhatsAppBroadcastDto[]> {
    return this.broadcastService.list();
  }

  @Post()
  @ApiOperation({ summary: "Compose and send a WhatsApp broadcast to opted-in learners" })
  @ApiOkResponse({ type: WhatsAppBroadcastDto })
  create(
    @Body() body: CreateBroadcastRequestDto,
    @CurrentUser() admin: UserWithRoles,
  ): Promise<WhatsAppBroadcastDto> {
    return this.broadcastService.create(
      admin.id,
      body.body,
      body.audience,
      body.courseId,
      body.customPhone,
    );
  }
}
