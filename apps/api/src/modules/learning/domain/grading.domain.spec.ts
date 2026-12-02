import { describe, expect, it } from "vitest";

import { gradeAttempt, gradeQuestion } from "./grading.domain.js";

describe("gradeQuestion", () => {
  it("grades SINGLE as all-or-nothing", () => {
    const question = { id: "q1", type: "SINGLE" as const, correct: ["a"], points: 2 };
    expect(gradeQuestion(question, ["a"]).pointsEarned).toBe(2);
    expect(gradeQuestion(question, ["b"]).pointsEarned).toBe(0);
    expect(gradeQuestion(question, []).pointsEarned).toBe(0);
  });

  it("grades MULTI only on an exact matching set, no partial credit", () => {
    const question = { id: "q1", type: "MULTI" as const, correct: ["a", "b"], points: 2 };
    expect(gradeQuestion(question, ["a", "b"]).pointsEarned).toBe(2);
    expect(gradeQuestion(question, ["a"]).pointsEarned).toBe(0);
    expect(gradeQuestion(question, ["a", "b", "c"]).pointsEarned).toBe(0);
  });

  it("grades SHORT_TEXT after trim/lowercase/whitespace-collapse", () => {
    const question = { id: "q1", type: "SHORT_TEXT" as const, correct: ["Soil Health"], points: 1 };
    expect(gradeQuestion(question, ["  soil   health  "]).pointsEarned).toBe(1);
    expect(gradeQuestion(question, ["something else"]).pointsEarned).toBe(0);
  });

  it("grades TRUE_FALSE as all-or-nothing single selection", () => {
    const question = { id: "q1", type: "TRUE_FALSE" as const, correct: ["true"], points: 1 };
    expect(gradeQuestion(question, ["true"]).pointsEarned).toBe(1);
    expect(gradeQuestion(question, ["false"]).pointsEarned).toBe(0);
  });
});

describe("gradeAttempt", () => {
  it("computes scorePct as earned/available rounded", () => {
    const questions = [
      { id: "q1", type: "SINGLE" as const, correct: ["a"], points: 1 },
      { id: "q2", type: "SINGLE" as const, correct: ["a"], points: 1 },
      { id: "q3", type: "SINGLE" as const, correct: ["a"], points: 1 },
    ];
    const { scorePct } = gradeAttempt(questions, { q1: ["a"], q2: ["a"], q3: ["b"] });
    expect(scorePct).toBe(67);
  });

  it("returns 0 when there are no points available", () => {
    expect(gradeAttempt([], {}).scorePct).toBe(0);
  });
});
