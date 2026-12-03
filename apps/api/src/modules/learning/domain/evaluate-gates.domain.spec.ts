import { describe, expect, it } from "vitest";

import { evaluateGatesForTarget, type GateEvalContext } from "./evaluate-gates.domain.js";

/// Ported from reference/lovable/src/lib/course-access.test.ts — same
/// scenarios and expected reason wording, translated from the reference's
/// mutable in-memory draft + sample-data globals into direct
/// GateEvalContext construction (the real domain layer is DB-backed, not a
/// pure in-memory simulation).
function baseContext(overrides: Partial<GateEvalContext> = {}): GateEvalContext {
  return {
    gates: [],
    previousRequiredComplete: true,
    requiredQuizIds: [],
    bestQuizScoreByQuizId: new Map(),
    quizPassMarkByQuizId: new Map(),
    unlockRequestByGateId: new Map(),
    ...overrides,
  };
}

describe("evaluateGatesForTarget", () => {
  it("keeps an approval lesson locked while its request is pending", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [{ id: "gate-1", type: "INSTRUCTOR_APPROVAL" }],
        unlockRequestByGateId: new Map([["gate-1", { status: "PENDING", decisionNote: null }]]),
      }),
    );
    expect(result.unlocked).toBe(false);
    expect(result.reasons.map((r) => r.message)).toContain("Waiting for instructor approval.");
    expect(result.reasons[0]?.code).toBe("APPROVAL_PENDING");
  });

  it("unlocks an approval lesson when the instructor approves the request", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [{ id: "gate-1", type: "INSTRUCTOR_APPROVAL" }],
        unlockRequestByGateId: new Map([["gate-1", { status: "APPROVED", decisionNote: null }]]),
      }),
    );
    expect(result.unlocked).toBe(true);
  });

  it("explains the concrete quiz score required to unlock", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [{ id: "gate-1", type: "QUIZ_PASS" }],
        requiredQuizIds: ["quiz-1"],
        quizPassMarkByQuizId: new Map([["quiz-1", 70]]),
      }),
    );
    expect(result.unlocked).toBe(false);
    expect(result.reasons[0]?.message).toContain("70%");
    expect(result.reasons[0]?.code).toBe("QUIZ_NOT_PASSED");
  });

  it("allows a quiz lock after the learner achieves its minimum score", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [{ id: "gate-1", type: "QUIZ_PASS" }],
        requiredQuizIds: ["quiz-1"],
        quizPassMarkByQuizId: new Map([["quiz-1", 70]]),
        bestQuizScoreByQuizId: new Map([["quiz-1", 70]]),
      }),
    );
    expect(result.unlocked).toBe(true);
  });

  it("requires every quiz when a gate resolves to more than one (module-level)", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [{ id: "gate-1", type: "QUIZ_PASS" }],
        requiredQuizIds: ["quiz-1", "quiz-2"],
        quizPassMarkByQuizId: new Map([
          ["quiz-1", 70],
          ["quiz-2", 70],
        ]),
        bestQuizScoreByQuizId: new Map([["quiz-1", 100]]),
      }),
    );
    expect(result.unlocked).toBe(false);
    expect(result.reasons).toHaveLength(1);
    expect(result.reasons[0]?.quizId).toBe("quiz-2");
  });

  it("locks on an incomplete previous step", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [{ id: "gate-1", type: "PREVIOUS_COMPLETE" }],
        previousRequiredComplete: false,
      }),
    );
    expect(result.unlocked).toBe(false);
    expect(result.reasons[0]?.code).toBe("PREVIOUS_INCOMPLETE");
  });

  it("requires ALL gates on a target to pass (AND logic)", () => {
    const result = evaluateGatesForTarget(
      baseContext({
        gates: [
          { id: "gate-1", type: "PREVIOUS_COMPLETE" },
          { id: "gate-2", type: "QUIZ_PASS" },
        ],
        previousRequiredComplete: true,
        requiredQuizIds: ["quiz-1"],
        quizPassMarkByQuizId: new Map([["quiz-1", 70]]),
        bestQuizScoreByQuizId: new Map([["quiz-1", 100]]),
      }),
    );
    expect(result.unlocked).toBe(true);
  });
});
