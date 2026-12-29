import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import { WhatsAppQrDto, WhatsAppSessionStatusDto } from "../dto/whatsapp.dto.js";
import { WahaSessionService } from "../services/waha-session.service.js";

@Controller("admin/whatsapp/session")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminWhatsAppSessionController {
  constructor(private readonly wahaSession: WahaSessionService) {}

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
}
