import {
  AdminPaymentClaimListResponseSchema,
  DecidePaymentClaimRequestSchema,
  PaymentInstructionsSchema,
  RejectPaymentClaimRequestSchema,
  SubmitMpesaReferenceRequestSchema,
} from "@centop/contracts";
import { createZodDto } from "nestjs-zod";

export class PaymentInstructionsDto extends createZodDto(PaymentInstructionsSchema) {}
export class SubmitMpesaReferenceRequestDto extends createZodDto(
  SubmitMpesaReferenceRequestSchema,
) {}
export class AdminPaymentClaimListResponseDto extends createZodDto(
  AdminPaymentClaimListResponseSchema,
) {}
export class DecidePaymentClaimRequestDto extends createZodDto(DecidePaymentClaimRequestSchema) {}
export class RejectPaymentClaimRequestDto extends createZodDto(RejectPaymentClaimRequestSchema) {}
