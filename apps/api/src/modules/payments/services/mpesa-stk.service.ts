import { randomUUID } from "node:crypto";

import type { MpesaStkOrder } from "@centop/contracts";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { EnrollmentRepository } from "../../learning/repositories/enrollment.repository.js";
import { EnrollmentService } from "../../learning/services/enrollment.service.js";
import { WhatsAppSendService } from "../../whatsapp/services/whatsapp-send.service.js";
import { hashPhone } from "../domain/phone-hash.js";
import { MpesaStkRepository } from "../repositories/mpesa-stk.repository.js";
import { OrderRepository, type OrderWithDetail } from "../repositories/order.repository.js";
import { PaymentRepository } from "../repositories/payment.repository.js";

import { MPESA_BASE_URL, MpesaAuthService } from "./mpesa-auth.service.js";

const MPESA_SHORTCODE = process.env.MPESA_SHORTCODE ?? "";
const MPESA_PASSKEY = process.env.MPESA_PASSKEY ?? "";
const MPESA_CALLBACK_URL = process.env.MPESA_CALLBACK_URL ?? "";

// Safaricom's CallbackMetadata.Item entries are a flat name/value array, not
// an object — one shape for a successful STK push, absent entirely on a
// cancelled/failed one.
export interface StkCallbackMetadataItem {
  Name: string;
  Value: string | number;
}
// Fields marked optional even where Daraja's docs guarantee them — this
// interface describes untrusted external input hitting a public,
// unauthenticated endpoint, not a value this codebase constructed itself.
export interface StkCallbackBody {
  Body?: {
    stkCallback?: {
      MerchantRequestID: string;
      CheckoutRequestID: string;
      ResultCode: number;
      ResultDesc: string;
      CallbackMetadata?: { Item: StkCallbackMetadataItem[] };
    };
  };
}

function metadataValue(
  items: StkCallbackMetadataItem[] | undefined,
  name: string,
): string | number | undefined {
  return items?.find((item) => item.Name === name)?.Value;
}

function timestamp(): string {
  // Safaricom expects this in East Africa Time regardless of server TZ.
  const eat = new Date(Date.now() + 3 * 60 * 60 * 1000);
  return eat
    .toISOString()
    .replace(/[^0-9]/g, "")
    .slice(0, 14);
}

function toOrderDto(
  order: OrderWithDetail,
  checkoutRequestId: string | null,
  resultDesc: string | null,
): MpesaStkOrder {
  return {
    orderId: order.id,
    courseTitle: order.course.title,
    amountKsh: Math.round(order.amountMinor / 100),
    status: order.status,
    checkoutRequestId,
    resultDesc,
  };
}

@Injectable()
export class MpesaStkService {
  private readonly logger = new Logger(MpesaStkService.name);

  constructor(
    private readonly authService: MpesaAuthService,
    private readonly orderRepository: OrderRepository,
    private readonly stkRepository: MpesaStkRepository,
    private readonly paymentRepository: PaymentRepository,
    private readonly courseRepository: CourseRepository,
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly enrollmentService: EnrollmentService,
    private readonly sendService: WhatsAppSendService,
  ) {}

  /// Reuses an existing PENDING order for the same learner+course (same
  /// "retry unless already resolved" convention as PaymentClaim) rather than
  /// spawning a fresh Order per click — but always records a brand new
  /// MpesaStkRequest, since each STK push is its own Safaricom attempt even
  /// against the same purchase intent.
  async initiate(userId: string, courseSlug: string, phone: string): Promise<MpesaStkOrder> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) throw new NotFoundException(`Course "${courseSlug}" not found`);
    if (course.isFree) {
      throw new BadRequestException("This course is free — enrol directly, no payment needed.");
    }

    const existingEnrollment = await this.enrollmentRepository.findByUserAndCourse(
      userId,
      course.id,
    );
    if (existingEnrollment) {
      throw new ConflictException("You're already enrolled in this course");
    }

    const order =
      (await this.orderRepository.findLatestPendingForUserAndCourse(userId, course.id)) ??
      (await this.orderRepository.create({
        userId,
        courseId: course.id,
        amountMinor: course.priceMinor,
        idempotencyKey: randomUUID(),
      }));

    const stamp = timestamp();
    const password = Buffer.from(`${MPESA_SHORTCODE}${MPESA_PASSKEY}${stamp}`).toString("base64");
    const requestBody = {
      BusinessShortCode: MPESA_SHORTCODE,
      Password: password,
      Timestamp: stamp,
      TransactionType: "CustomerPayBillOnline",
      Amount: Math.round(order.amountMinor / 100),
      PartyA: phone,
      PartyB: MPESA_SHORTCODE,
      PhoneNumber: phone,
      CallBackURL: MPESA_CALLBACK_URL,
      AccountReference: order.id.slice(0, 12),
      TransactionDesc: order.course.title.slice(0, 13),
    };
    // Password is base64(ShortCode+Passkey+Timestamp) — trivially reversible
    // back to the passkey itself, so the stored copy redacts it.
    const storedRequestBody = { ...requestBody, Password: "[REDACTED]" };

    const stkRequest = await this.stkRepository.createRequest({
      orderId: order.id,
      phoneHash: hashPhone(phone),
      amountMinor: order.amountMinor,
      requestPayload: storedRequestBody,
    });

    const token = await this.authService.getAccessToken();
    const response = await fetch(`${MPESA_BASE_URL}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(requestBody),
    });
    const result = (await response.json().catch(() => ({}))) as {
      ResponseCode?: string;
      ResponseDescription?: string;
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      errorMessage?: string;
    };

    await this.stkRepository.recordResponse(stkRequest.id, {
      merchantRequestId: result.MerchantRequestID ?? null,
      checkoutRequestId: result.CheckoutRequestID ?? null,
      responsePayload: result,
      responseCode: result.ResponseCode ?? null,
    });

    if (result.ResponseCode !== "0" || !result.CheckoutRequestID) {
      this.logger.warn(`STK push rejected for order ${order.id}: ${JSON.stringify(result)}`);
      throw new BadRequestException(
        result.errorMessage ?? result.ResponseDescription ?? "M-Pesa did not accept this request",
      );
    }

    return toOrderDto(order, result.CheckoutRequestID, null);
  }

  async getStatus(userId: string, orderId: string): Promise<MpesaStkOrder> {
    const order = await this.orderRepository.findById(orderId);
    if (order?.userId !== userId) throw new NotFoundException("Order not found");

    const latestRequest = order.stkRequests[0];
    return toOrderDto(
      order,
      latestRequest?.checkoutRequestId ?? null,
      latestRequest?.callback?.resultDesc ?? null,
    );
  }

  /// Processes one Daraja STK callback delivery. Idempotent — a redelivered
  /// callback (same CheckoutRequestID) is a no-op the second time.
  async processCallback(body: StkCallbackBody): Promise<void> {
    const cb = body.Body?.stkCallback;
    if (!cb) return;

    const stkRequest = await this.stkRepository.findRequestByCheckoutRequestId(
      cb.CheckoutRequestID,
    );
    const callback = await this.stkRepository.createCallbackIfNew({
      stkRequestId: stkRequest?.id ?? null,
      checkoutRequestId: cb.CheckoutRequestID,
      merchantRequestId: cb.MerchantRequestID,
      resultCode: cb.ResultCode,
      resultDesc: cb.ResultDesc,
      rawPayload: body as object,
    });
    if (!callback) return; // already processed this exact callback before

    if (!stkRequest) {
      this.logger.warn(`STK callback for unknown CheckoutRequestID ${cb.CheckoutRequestID}`);
      await this.stkRepository.markCallbackProcessed(callback.id);
      return;
    }

    const order = stkRequest.order;
    if (cb.ResultCode !== 0) {
      await this.orderRepository.markFailed(order.id);
      await this.stkRepository.markCallbackProcessed(callback.id);
      return;
    }

    const items = cb.CallbackMetadata?.Item;
    const receiptNumber = String(metadataValue(items, "MpesaReceiptNumber") ?? "");
    const amount = Number(metadataValue(items, "Amount") ?? 0);
    const phone = String(metadataValue(items, "PhoneNumber") ?? "");

    const payment = await this.paymentRepository.createIfNew({
      orderId: order.id,
      provider: "MPESA_STK",
      providerRef: receiptNumber,
      amountMinor: Math.round(amount * 100),
      phoneHash: phone ? hashPhone(phone) : null,
      rawPayload: body as object,
      receivedAt: new Date(),
    });

    if (payment) {
      await this.orderRepository.markPaid(order.id);
      await this.enrollmentService.enroll(order.userId, order.course.slug, "whatsapp");
      await this.notify(
        order,
        `🎓 Payment received for "${order.course.title}" — you're enrolled! Reply "learn" to start.`,
      );
    }
    await this.stkRepository.markCallbackProcessed(callback.id);
  }

  private async notify(
    order: { user: { phone: string | null; whatsappOptedInAt: Date | null } },
    text: string,
  ): Promise<void> {
    if (!order.user.phone || !order.user.whatsappOptedInAt) return;
    await this.sendService.enqueue({
      chatPhone: order.user.phone,
      module: "notifications",
      kind: "payment_decision",
      payload: { type: "text", text },
    });
  }
}
