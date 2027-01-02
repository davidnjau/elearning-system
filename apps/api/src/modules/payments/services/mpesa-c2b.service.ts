import { Injectable, Logger } from "@nestjs/common";

import { EnrollmentService } from "../../learning/services/enrollment.service.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { hashPhone } from "../domain/phone-hash.js";
import { MpesaC2bRepository } from "../repositories/mpesa-c2b.repository.js";
import { PaymentClaimRepository } from "../repositories/payment-claim.repository.js";
import { PaymentRepository } from "../repositories/payment.repository.js";

import { MPESA_BASE_URL, MpesaAuthService } from "./mpesa-auth.service.js";

const MPESA_SHORTCODE = process.env.MPESA_SHORTCODE ?? "";
const MPESA_C2B_CONFIRMATION_URL = process.env.MPESA_C2B_CONFIRMATION_URL ?? "";

// Safaricom's C2B Confirmation payload — always sent AFTER the transaction
// has already completed (informational only; there's no rejecting it here,
// unlike the separate, optional Validation callback this integration
// doesn't register for).
export interface C2bConfirmationBody {
  TransactionType: string;
  TransID: string;
  TransTime: string; // yyyyMMddHHmmss
  TransAmount: string;
  BusinessShortCode: string;
  BillRefNumber: string;
  MSISDN: string;
  FirstName?: string;
}

function parseTransTime(value: string): Date {
  const y = value.slice(0, 4);
  const mo = value.slice(4, 6);
  const d = value.slice(6, 8);
  const h = value.slice(8, 10);
  const mi = value.slice(10, 12);
  const s = value.slice(12, 14);
  return new Date(`${y}-${mo}-${d}T${h}:${mi}:${s}+03:00`);
}

@Injectable()
export class MpesaC2bService {
  private readonly logger = new Logger(MpesaC2bService.name);

  constructor(
    private readonly c2bRepository: MpesaC2bRepository,
    private readonly claimRepository: PaymentClaimRepository,
    private readonly paymentRepository: PaymentRepository,
    private readonly enrollmentService: EnrollmentService,
    private readonly sendService: WhatsAppSendService,
    private readonly authService: MpesaAuthService,
  ) {}

  /// One-off (idempotent — re-running just overwrites the prior
  /// registration) admin action: tells Safaricom where to deliver C2B
  /// confirmations for this shortcode. ResponseType "Completed" means any
  /// payment is treated as completed by default, matching the "store
  /// everything, reject nothing" intent — this shortcode has no Validation
  /// URL actually enabled, so ValidationURL is required by the API but
  /// never invoked in practice.
  async registerUrls(): Promise<{ responseCode: string; responseDescription: string }> {
    const token = await this.authService.getAccessToken();
    const response = await fetch(`${MPESA_BASE_URL}/mpesa/c2b/v2/registerurl`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        ShortCode: MPESA_SHORTCODE,
        ResponseType: "Completed",
        ConfirmationURL: MPESA_C2B_CONFIRMATION_URL,
        ValidationURL: MPESA_C2B_CONFIRMATION_URL,
      }),
    });
    const result = (await response.json().catch(() => ({}))) as {
      ResponseCode?: string;
      ResponseDescription?: string;
      errorMessage?: string;
    };
    if (!response.ok) {
      throw new Error(result.errorMessage ?? result.ResponseDescription ?? "Registration failed");
    }
    return {
      responseCode: result.ResponseCode ?? "",
      responseDescription: result.ResponseDescription ?? "",
    };
  }

  /// Every confirmed paybill deposit is stored regardless of match outcome
  /// — this shortcode also receives payments unrelated to CENTOP, and those
  /// stay as UNMATCHED rows for manual reconciliation rather than being
  /// discarded. Idempotent on Safaricom's own TransID.
  async processConfirmation(body: C2bConfirmationBody): Promise<void> {
    const amountMinor = Math.round(Number(body.TransAmount) * 100);
    const transaction = await this.c2bRepository.createIfNew({
      transId: body.TransID,
      shortCode: body.BusinessShortCode,
      amountMinor,
      msisdn: body.MSISDN,
      billRefNumber: body.BillRefNumber.trim(),
      transactionTime: parseTransTime(body.TransTime),
      rawPayload: body as object,
    });
    if (!transaction) return; // already processed this exact TransID before

    const claim = await this.claimRepository.findByAccountNumber(body.BillRefNumber.trim());
    if (claim?.status !== "PENDING") {
      this.logger.log(
        `C2B deposit ${body.TransID} (ref "${body.BillRefNumber}") did not match a pending claim — stored as unmatched`,
      );
      return;
    }

    const payment = await this.paymentRepository.createIfNew({
      paymentClaimId: claim.id,
      provider: "MPESA_C2B",
      providerRef: body.TransID,
      amountMinor,
      phoneHash: hashPhone(body.MSISDN),
      rawPayload: body as object,
      receivedAt: new Date(),
    });
    if (!payment) return;

    await this.c2bRepository.markMatched(transaction.id, claim.id);

    // Underpaid (or, implausibly, overpaid) deposits attach the Payment
    // record as evidence but stop short of auto-enrolling — an admin
    // reviews it manually via the existing approve/reject flow instead of
    // silently granting access to a course that wasn't fully paid for.
    if (amountMinor < claim.amountMinor) {
      this.logger.warn(
        `C2B deposit ${body.TransID} for claim ${claim.id} is short: paid ${String(amountMinor)}, owed ${String(claim.amountMinor)} — left for admin review`,
      );
      return;
    }

    await this.claimRepository.autoApprove(
      claim.id,
      `Auto-confirmed via M-Pesa (TransID: ${body.TransID})`,
    );
    await this.enrollmentService.enroll(claim.userId, claim.course.slug, "whatsapp");
    await this.notify(
      claim,
      `🎓 Payment received for "${claim.course.title}" — you're enrolled! Reply "learn" to start.`,
    );
  }

  private async notify(
    claim: { user: { phone: string | null; whatsappOptedInAt: Date | null } },
    text: string,
  ): Promise<void> {
    if (!claim.user.phone || !claim.user.whatsappOptedInAt) return;
    await this.sendService.enqueue({
      chatPhone: claim.user.phone,
      module: "notifications",
      kind: "payment_decision",
      payload: { type: "text", text },
    });
  }
}
