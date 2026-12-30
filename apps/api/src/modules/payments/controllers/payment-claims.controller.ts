import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { PaymentInstructionsDto, SubmitMpesaReferenceRequestDto } from "../dto/payment.dto.js";
import { PaymentClaimService } from "../services/payment-claim.service.js";

@Controller("courses")
@UseGuards(SessionGuard)
export class PaymentClaimsController {
  constructor(private readonly paymentClaimService: PaymentClaimService) {}

  @Get(":slug/payment-claim")
  @ApiOperation({ summary: "Get the signed-in learner's current payment claim for a course" })
  @ApiOkResponse({ type: PaymentInstructionsDto })
  getCurrent(
    @Param("slug") slug: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<PaymentInstructionsDto | null> {
    return this.paymentClaimService.getCurrentClaim(user.id, slug);
  }

  @Post(":slug/payment-claim")
  @ApiOperation({ summary: "Start (or resume) a manual M-Pesa payment claim for a paid course" })
  @ApiOkResponse({ type: PaymentInstructionsDto })
  create(
    @Param("slug") slug: string,
    @CurrentUser() user: UserWithRoles,
  ): Promise<PaymentInstructionsDto> {
    return this.paymentClaimService.getOrCreateClaim(user.id, slug);
  }

  @Post(":slug/payment-claim/reference")
  @ApiOperation({ summary: "Submit the M-Pesa reference for a pending payment claim" })
  @ApiOkResponse({ type: PaymentInstructionsDto })
  submitReference(
    @Param("slug") slug: string,
    @Body() body: SubmitMpesaReferenceRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<PaymentInstructionsDto> {
    return this.paymentClaimService.submitReference(user.id, slug, body.mpesaReference);
  }
}
