import { BadRequestException, Body, Controller, Get, Post, Put, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import { normalizePhone } from "../domain/phone.js";
import {
  SetWhatsAppLinkNumberRequestDto,
  WhatsAppLinkNumberDto,
  WhatsAppQrDto,
  WhatsAppSessionStatusDto,
} from "../dto/whatsapp.dto.js";
import { WhatsAppLinkNumberRepository } from "../repositories/whatsapp-link-number.repository.js";
import { WahaSessionService } from "../services/waha-session.service.js";

@Controller("admin/whatsapp/session")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminWhatsAppSessionController {
  constructor(
    private readonly wahaSession: WahaSessionService,
    private readonly linkNumberRepository: WhatsAppLinkNumberRepository,
  ) {}

  @Get()
  @ApiOperation({ summary: "Get the WAHA session's current link status" })
  @ApiOkResponse({ type: WhatsAppSessionStatusDto })
  async status(): Promise<WhatsAppSessionStatusDto> {
    return { status: await this.wahaSession.getStatus() };
  }

  @Get("qr")
  @ApiOperation({ summary: "Get the current QR code to link a phone, if one is available" })
  @ApiOkResponse({ type: WhatsAppQrDto })
  async qr(): Promise<WhatsAppQrDto> {
    return { qrDataUrl: await this.wahaSession.getQrDataUrl() };
  }

  @Post("restart")
  @ApiOperation({ summary: "Delete and recreate the session (e.g. after a FAILED/stuck state)" })
  @ApiOkResponse({ type: WhatsAppSessionStatusDto })
  async restart(): Promise<WhatsAppSessionStatusDto> {
    return { status: await this.wahaSession.restartSession() };
  }

  @Get("number")
  @ApiOperation({ summary: "Get the dedicated WhatsApp number learners link to" })
  @ApiOkResponse({ type: WhatsAppLinkNumberDto })
  async getNumber(): Promise<WhatsAppLinkNumberDto> {
    const info = await this.linkNumberRepository.get();
    return { number: info?.number ?? null, updatedAt: info?.updatedAt.toISOString() ?? null };
  }

  @Put("number")
  @ApiOperation({
    summary:
      "Set the dedicated WhatsApp number learners link to — restarts the session automatically if it's a different number",
  })
  @ApiOkResponse({ type: WhatsAppLinkNumberDto })
  async setNumber(@Body() body: SetWhatsAppLinkNumberRequestDto): Promise<WhatsAppLinkNumberDto> {
    const normalized = normalizePhone(body.number);
    if (!normalized) throw new BadRequestException("Enter a valid phone number.");
    const result = await this.linkNumberRepository.set(normalized);
    if (result.changed) await this.wahaSession.restartSession();
    return { number: result.number, updatedAt: result.updatedAt.toISOString() };
  }
}
