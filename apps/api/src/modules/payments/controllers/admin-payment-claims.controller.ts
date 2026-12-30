import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { Roles } from "../../auth/decorators/roles.decorator.js";
import { RolesGuard } from "../../auth/guards/roles.guard.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import {
  AdminPaymentClaimListQueryDto,
  AdminPaymentClaimListResponseDto,
  DecidePaymentClaimRequestDto,
  RejectPaymentClaimRequestDto,
} from "../dto/payment.dto.js";
import { PaymentClaimService } from "../services/payment-claim.service.js";

@Controller("admin/payment-claims")
@UseGuards(SessionGuard, RolesGuard)
@Roles("ADMIN")
export class AdminPaymentClaimsController {
  constructor(private readonly paymentClaimService: PaymentClaimService) {}

  @Get()
  @ApiOperation({ summary: "List manual M-Pesa payment claims, filtered by status" })
  @ApiOkResponse({ type: AdminPaymentClaimListResponseDto })
  list(@Query() query: AdminPaymentClaimListQueryDto): Promise<AdminPaymentClaimListResponseDto> {
    return this.paymentClaimService.listForAdmin(query);
  }

  @Post(":id/approve")
  @ApiOperation({ summary: "Approve a payment claim — grants the course enrollment" })
  async approve(
    @Param("id") id: string,
    @Body() body: DecidePaymentClaimRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ decided: true }> {
    await this.paymentClaimService.approve(id, user.id, body.note);
    return { decided: true };
  }

  @Post(":id/reject")
  @ApiOperation({ summary: "Reject a payment claim — a reason is required" })
  async reject(
    @Param("id") id: string,
    @Body() body: RejectPaymentClaimRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<{ decided: true }> {
    await this.paymentClaimService.reject(id, user.id, body.note);
    return { decided: true };
  }
}
