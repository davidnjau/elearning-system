import { Body, Controller, HttpCode, Logger, Post } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";

import type { C2bConfirmationBody } from "../services/mpesa-c2b.service.js";
import { MpesaC2bService } from "../services/mpesa-c2b.service.js";
import type { StkCallbackBody } from "../services/mpesa-stk.service.js";
import { MpesaStkService } from "../services/mpesa-stk.service.js";

/// Public by design — Safaricom's Daraja API calls these directly (no
/// session to check), matching the same pattern as the WhatsApp webhook
/// controller. Daraja has no webhook-signing mechanism to verify against
/// (unlike WAHA's HMAC header); authenticity instead comes from the
/// checkoutRequestId/TransID matching a request/transaction we actually
/// know about, checked inside each service.
@ApiExcludeController()
@Controller("payments/mpesa")
export class MpesaCallbackController {
  private readonly logger = new Logger(MpesaCallbackController.name);

  constructor(
    private readonly stkService: MpesaStkService,
    private readonly c2bService: MpesaC2bService,
  ) {}

  @Post("callback")
  @HttpCode(200)
  async handleStkCallback(
    @Body() body: StkCallbackBody,
  ): Promise<{ ResultCode: number; ResultDesc: string }> {
    try {
      await this.stkService.processCallback(body);
    } catch (error) {
      this.logger.error(`Failed to process STK callback: ${(error as Error).message}`);
    }
    // Daraja expects a 200 + this ack shape regardless of what we did with
    // it internally — it has no concept of "retry me," and returning a
    // non-success shape here doesn't change Safaricom's own behavior.
    return { ResultCode: 0, ResultDesc: "Accepted" };
  }

  @Post("c2b/confirmation")
  @HttpCode(200)
  async handleC2bConfirmation(
    @Body() body: C2bConfirmationBody,
  ): Promise<{ ResultCode: number; ResultDesc: string }> {
    try {
      await this.c2bService.processConfirmation(body);
    } catch (error) {
      this.logger.error(`Failed to process C2B confirmation: ${(error as Error).message}`);
    }
    return { ResultCode: 0, ResultDesc: "Accepted" };
  }
}
