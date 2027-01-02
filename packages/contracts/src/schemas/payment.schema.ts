import { z } from "zod";

export const PaymentClaimStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);
export type PaymentClaimStatus = z.infer<typeof PaymentClaimStatusSchema>;

/// What a learner sees for their own in-progress (or decided) payment claim
/// on a course — the manual M-Pesa paybill instructions plus wherever it's
/// got to since.
export const PaymentInstructionsSchema = z.object({
  claimId: z.string(),
  courseTitle: z.string(),
  paybillNumber: z.string().nullable(),
  accountNumber: z.string(),
  amountKsh: z.number().int(),
  mpesaReference: z.string().nullable(),
  status: PaymentClaimStatusSchema,
  decisionNote: z.string().nullable(),
});
export type PaymentInstructions = z.infer<typeof PaymentInstructionsSchema>;

export const SubmitMpesaReferenceRequestSchema = z.object({
  mpesaReference: z.string().min(3).max(40),
});
export type SubmitMpesaReferenceRequest = z.infer<typeof SubmitMpesaReferenceRequestSchema>;

/// One row in the admin's Pending Payments queue.
export const AdminPaymentClaimSchema = z.object({
  id: z.string(),
  learnerName: z.string(),
  learnerPhone: z.string().nullable(),
  courseTitle: z.string(),
  accountNumber: z.string(),
  amountKsh: z.number().int(),
  mpesaReference: z.string().nullable(),
  status: PaymentClaimStatusSchema,
  createdAt: z.iso.datetime(),
  submittedAt: z.iso.datetime().nullable(),
  decidedAt: z.iso.datetime().nullable(),
  decisionNote: z.string().nullable(),
});
export type AdminPaymentClaim = z.infer<typeof AdminPaymentClaimSchema>;

export const AdminPaymentClaimListResponseSchema = z.object({
  claims: z.array(AdminPaymentClaimSchema),
  /// Always the global "awaiting review" count (reference submitted, not
  /// yet decided) regardless of which status tab is being viewed — drives
  /// the "Waiting Review" tab's badge.
  pendingCount: z.number().int(),
});
export type AdminPaymentClaimListResponse = z.infer<typeof AdminPaymentClaimListResponseSchema>;

export const AdminPaymentClaimListQuerySchema = z.object({
  status: PaymentClaimStatusSchema.default("PENDING"),
  /// Matches against the M-Pesa reference, case-insensitive substring.
  search: z.string().optional(),
});
export type AdminPaymentClaimListQuery = z.infer<typeof AdminPaymentClaimListQuerySchema>;

export const DecidePaymentClaimRequestSchema = z.object({
  note: z.string().max(500).optional(),
});
export type DecidePaymentClaimRequest = z.infer<typeof DecidePaymentClaimRequestSchema>;

/// Rejection always carries a reason — unlike approval, where "approved" is
/// self-explanatory, a learner must know what to fix before trying again.
export const RejectPaymentClaimRequestSchema = z.object({
  note: z.string().min(1, "A reason is required").max(500),
});
export type RejectPaymentClaimRequest = z.infer<typeof RejectPaymentClaimRequestSchema>;

export const OrderStatusSchema = z.enum([
  "PENDING",
  "PAID",
  "FAILED",
  "EXPIRED",
  "CANCELLED",
  "REFUNDED",
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const InitiateMpesaStkRequestSchema = z.object({
  /// 2547XXXXXXXX or 2541XXXXXXXX — the number the STK prompt is pushed to,
  /// not necessarily the learner's linked WhatsApp number.
  phone: z.string().regex(/^254[17]\d{8}$/, "Phone must be 2547XXXXXXXX or 2541XXXXXXXX"),
});
export type InitiateMpesaStkRequest = z.infer<typeof InitiateMpesaStkRequestSchema>;

/// What the learner's "check your phone" screen polls for.
export const MpesaStkOrderSchema = z.object({
  orderId: z.string(),
  courseTitle: z.string(),
  amountKsh: z.number().int(),
  status: OrderStatusSchema,
  /// Set once Safaricom has accepted the push; null while the initiate call
  /// is still in flight or if it was rejected outright.
  checkoutRequestId: z.string().nullable(),
  /// Safaricom's own human-readable result text once a callback has arrived
  /// (e.g. "The service request is processed successfully." or "Request
  /// cancelled by user") — shown as-is rather than re-worded.
  resultDesc: z.string().nullable(),
});
export type MpesaStkOrder = z.infer<typeof MpesaStkOrderSchema>;
