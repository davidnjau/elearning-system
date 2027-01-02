import type { MpesaStkOrder } from "@centop/contracts";
import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiOkResponse, ApiOperation } from "@nestjs/swagger";

import { CurrentUser } from "../../auth/decorators/current-user.decorator.js";
import { SessionGuard } from "../../auth/guards/session.guard.js";
import type { UserWithRoles } from "../../auth/repositories/user-auth.repository.js";
import { InitiateMpesaStkRequestDto, MpesaStkOrderDto } from "../dto/payment.dto.js";
import { MpesaStkService } from "../services/mpesa-stk.service.js";

@Controller()
@UseGuards(SessionGuard)
export class OrdersController {
  constructor(private readonly stkService: MpesaStkService) {}

  @Post("courses/:slug/mpesa-stk")
  @ApiOperation({ summary: "Push an M-Pesa STK prompt to pay for a course" })
  @ApiOkResponse({ type: MpesaStkOrderDto })
  initiate(
    @Param("slug") slug: string,
    @Body() body: InitiateMpesaStkRequestDto,
    @CurrentUser() user: UserWithRoles,
  ): Promise<MpesaStkOrder> {
    return this.stkService.initiate(user.id, slug, body.phone);
  }

  @Get("orders/:id")
  @ApiOperation({ summary: "Poll an M-Pesa STK order's status" })
  @ApiOkResponse({ type: MpesaStkOrderDto })
  getStatus(@Param("id") id: string, @CurrentUser() user: UserWithRoles): Promise<MpesaStkOrder> {
    return this.stkService.getStatus(user.id, id);
  }
}
