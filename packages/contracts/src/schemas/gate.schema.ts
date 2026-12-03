import { z } from "zod";

export const GateTargetTypeSchema = z.enum(["MODULE", "LESSON"]);
export type GateTargetType = z.infer<typeof GateTargetTypeSchema>;

export const GateTypeSchema = z.enum(["PREVIOUS_COMPLETE", "QUIZ_PASS", "INSTRUCTOR_APPROVAL"]);
export type GateType = z.infer<typeof GateTypeSchema>;

export const ApprovalStatusSchema = z.enum(["PENDING", "APPROVED", "REJECTED"]);
export type ApprovalStatus = z.infer<typeof ApprovalStatusSchema>;

/// Which quiz(zes) a QUIZ_PASS gate requires is resolved implicitly by
/// position at evaluation time (see evaluate-gates.domain.ts), not stored
/// here — there's no quiz-picker or min-score override in the builder UI.
export const GateInputSchema = z.object({
  id: z.string().optional(),
  type: GateTypeSchema,
  position: z.number().int(),
});

export type GateInput = z.infer<typeof GateInputSchema>;

export const ReasonCodeSchema = z.enum([
  "PREVIOUS_INCOMPLETE",
  "QUIZ_NOT_PASSED",
  "APPROVAL_NEEDED",
  "APPROVAL_PENDING",
  "APPROVAL_REJECTED",
]);

export type ReasonCode = z.infer<typeof ReasonCodeSchema>;

export const ReasonSchema = z.object({
  code: ReasonCodeSchema,
  message: z.string(),
  quizId: z.string().optional(),
  bestScore: z.number().int().optional(),
  requiredScore: z.number().int().optional(),
  gateId: z.string().optional(),
  decisionNote: z.string().optional(),
});

export type Reason = z.infer<typeof ReasonSchema>;

export const GateEvaluationSchema = z.object({
  unlocked: z.boolean(),
  reasons: z.array(ReasonSchema),
});

export type GateEvaluation = z.infer<typeof GateEvaluationSchema>;

export const CreateUnlockRequestSchema = z.object({
  message: z.string().max(2000).optional(),
});

export type CreateUnlockRequestInput = z.infer<typeof CreateUnlockRequestSchema>;

export const DecideRequestSchema = z.object({
  note: z.string().max(2000).optional(),
});

export type DecideRequestInput = z.infer<typeof DecideRequestSchema>;

export const UnlockRequestSummarySchema = z.object({
  id: z.string(),
  gateId: z.string(),
  status: ApprovalStatusSchema,
  learnerMessage: z.string().nullable(),
  decidedAt: z.iso.datetime().nullable(),
  decisionNote: z.string().nullable(),
  createdAt: z.iso.datetime(),
  learnerName: z.string(),
  courseTitle: z.string(),
  itemTitle: z.string(),
});

export type UnlockRequestSummary = z.infer<typeof UnlockRequestSummarySchema>;

export const CertificateRequestSummarySchema = z.object({
  id: z.string(),
  enrollmentId: z.string(),
  status: ApprovalStatusSchema,
  requestedAt: z.iso.datetime(),
  decidedAt: z.iso.datetime().nullable(),
  decisionNote: z.string().nullable(),
  learnerName: z.string(),
  courseTitle: z.string(),
  snapshot: z.object({
    completedAt: z.iso.datetime(),
    quizScores: z.array(z.object({ quizTitle: z.string(), bestScorePct: z.number().int() })),
    notes: z.array(z.string()),
  }),
});

export type CertificateRequestSummary = z.infer<typeof CertificateRequestSummarySchema>;

export const ApprovalsInboxResponseSchema = z.object({
  unlockRequests: z.array(UnlockRequestSummarySchema),
  certificateRequests: z.array(CertificateRequestSummarySchema),
  unlockPendingCount: z.number().int(),
  certificatePendingCount: z.number().int(),
});

export type ApprovalsInboxResponse = z.infer<typeof ApprovalsInboxResponseSchema>;

export const CertificateStatusSchema = z.enum(["NOT_ELIGIBLE", "PENDING", "REJECTED", "ISSUED"]);
export type CertificateStatus = z.infer<typeof CertificateStatusSchema>;

export const CertificateStatusResponseSchema = z.object({
  status: CertificateStatusSchema,
  decisionNote: z.string().nullable(),
  missingRequirements: z.array(z.string()),
});

export type CertificateStatusResponse = z.infer<typeof CertificateStatusResponseSchema>;
