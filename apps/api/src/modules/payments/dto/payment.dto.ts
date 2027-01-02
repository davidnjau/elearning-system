import {
  AdminPaymentClaimListQuerySchema,
  AdminPaymentClaimListResponseSchema,
  DecidePaymentClaimRequestSchema,
  InitiateMpesaStkRequestSchema,
  MpesaStkOrderSchema,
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
export class AdminPaymentClaimListQueryDto extends createZodDto(AdminPaymentClaimListQuerySchema) {}
export class DecidePaymentClaimRequestDto extends createZodDto(DecidePaymentClaimRequestSchema) {}
export class RejectPaymentClaimRequestDto extends createZodDto(RejectPaymentClaimRequestSchema) {}
export class InitiateMpesaStkRequestDto extends createZodDto(InitiateMpesaStkRequestSchema) {}
export class MpesaStkOrderDto extends createZodDto(MpesaStkOrderSchema) {}
