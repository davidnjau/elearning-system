export interface GateInput {
  id: string;
  type: "PREVIOUS_COMPLETE" | "QUIZ_PASS" | "INSTRUCTOR_APPROVAL";
}

export type ReasonCode =
  | "PREVIOUS_INCOMPLETE"
  | "QUIZ_NOT_PASSED"
  | "APPROVAL_NEEDED"
  | "APPROVAL_PENDING"
  | "APPROVAL_REJECTED";

export interface Reason {
  code: ReasonCode;
  message: string;
  quizId?: string;
  bestScore?: number;
  requiredScore?: number;
  gateId?: string;
  decisionNote?: string;
}

export interface UnlockRequestState {
  status: "PENDING" | "APPROVED" | "REJECTED";
  decisionNote: string | null;
}

export interface GateEvalContext {
  gates: GateInput[];
  /// Precomputed by the caller — whether the previous required module/
  /// lesson (module-scoped or lesson-scoped, depending on the target) is
  /// complete.
  previousRequiredComplete: boolean;
  /// Which quiz(zes) a QUIZ_PASS gate on this target requires — resolved by
  /// the caller from course structure (nearest preceding quiz lesson for a
  /// lesson target; every quiz lesson in the previous module for a module
  /// target). Empty array ⇒ trivially satisfied, same as having no gate.
  requiredQuizIds: string[];
  bestQuizScoreByQuizId: Map<string, number>;
  quizPassMarkByQuizId: Map<string, number>;
  unlockRequestByGateId: Map<string, UnlockRequestState>;
}

export interface GateEvaluation {
  unlocked: boolean;
  reasons: Reason[];
}

/// A lesson (or module) is unlocked only when every gate attached to it
/// passes — AND logic, never OR. Mirrors
/// reference/lovable/src/lib/course-access.ts's getLessonAccess reasoning,
/// but server-authoritative and DB-backed via GateService instead of
/// reaching into in-memory sample data.
export function evaluateGatesForTarget(ctx: GateEvalContext): GateEvaluation {
  const reasons: Reason[] = [];

  for (const gate of ctx.gates) {
    if (gate.type === "PREVIOUS_COMPLETE" && !ctx.previousRequiredComplete) {
      reasons.push({
        code: "PREVIOUS_INCOMPLETE",
        message: "Complete the previous step to unlock.",
        gateId: gate.id,
      });
    }

    if (gate.type === "QUIZ_PASS") {
      for (const quizId of ctx.requiredQuizIds) {
        const bestScore = ctx.bestQuizScoreByQuizId.get(quizId) ?? 0;
        const requiredScore = ctx.quizPassMarkByQuizId.get(quizId) ?? 70;
        if (bestScore < requiredScore) {
          reasons.push({
            code: "QUIZ_NOT_PASSED",
            message: `Pass the required quiz with ${String(requiredScore)}% or more.`,
            quizId,
            bestScore,
            requiredScore,
            gateId: gate.id,
          });
        }
      }
    }

    if (gate.type === "INSTRUCTOR_APPROVAL") {
      const request = ctx.unlockRequestByGateId.get(gate.id);
      if (request?.status !== "APPROVED") {
        const code: ReasonCode =
          request?.status === "PENDING"
            ? "APPROVAL_PENDING"
            : request?.status === "REJECTED"
              ? "APPROVAL_REJECTED"
              : "APPROVAL_NEEDED";
        const message =
          request?.status === "PENDING"
            ? "Waiting for instructor approval."
            : request?.status === "REJECTED"
              ? "Approval was rejected. You can request it again."
              : "Instructor approval is required to unlock.";
        reasons.push({
          code,
          message,
          gateId: gate.id,
          decisionNote: request?.decisionNote ?? undefined,
        });
      }
    }
  }

  return { unlocked: reasons.length === 0, reasons };
}
