import { Controller, Post, UseGuards } from "@nestjs/common";
import { ApiOperation } from "@nestjs/swagger";

import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import { MpesaC2bService } from "../services/mpesa-c2b.service.js";

@Controller("admin/payments/mpesa")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminMpesaController {
  constructor(private readonly c2bService: MpesaC2bService) {}

  @Post("register-c2b-urls")
  @ApiOperation({
    summary:
      "Register this shortcode's C2B confirmation URL with Safaricom — re-running overwrites any prior registration on this shortcode",
  })
  registerC2bUrls(): Promise<{ responseCode: string; responseDescription: string }> {
    return this.c2bService.registerUrls();
  }
}
