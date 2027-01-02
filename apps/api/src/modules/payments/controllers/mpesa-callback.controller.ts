import { Body, Controller, HttpCode, Logger, Post } from "@nestjs/common";
import { ApiExcludeController } from "@nestjs/swagger";

/// Public by design — Safaricom's Daraja API calls this directly (no
/// session to check), matching the same pattern as the WhatsApp webhook
/// controller. Currently log-only scaffolding for manually testing the
/// STK Push callback round-trip against the live Daraja API (see
/// ~/Downloads/stk_push_test.py) — the real Phase 3 payment integration
/// (creating/settling an Order+Payment row, not just logging) replaces
/// this handler's body later without needing a new callback URL.
@ApiExcludeController()
@Controller("payments/mpesa")
export class MpesaCallbackController {
  private readonly logger = new Logger(MpesaCallbackController.name);

  @Post("callback")
  @HttpCode(200)
  handleCallback(@Body() body: unknown): { ResultCode: number; ResultDesc: string } {
    this.logger.log(`M-Pesa STK Push callback received: ${JSON.stringify(body)}`);
    return { ResultCode: 0, ResultDesc: "Accepted" };
  }
}
