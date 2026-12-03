import { describe, expect, it } from "vitest";

import {
  validateCurriculum,
  type CurriculumValidationInput,
  type LessonDraft,
  type ModuleDraft,
} from "./validate-curriculum.domain.js";

function makeLesson(overrides: Partial<LessonDraft> = {}): LessonDraft {
  return { id: "lesson-1", title: "Lesson 1", type: "VIDEO", gates: [], quiz: null, ...overrides };
}

function makeModule(overrides: Partial<ModuleDraft> = {}): ModuleDraft {
  return { id: "module-1", title: "Module 1", gates: [], lessons: [makeLesson()], ...overrides };
}

function baseInput(overrides: Partial<CurriculumValidationInput> = {}): CurriculumValidationInput {
  return { certificateMinScorePct: null, modules: [makeModule()], ...overrides };
}

describe("validateCurriculum", () => {
  it("passes a minimal valid curriculum", () => {
    expect(validateCurriculum(baseInput())).toEqual([]);
  });

  it("requires at least one module", () => {
    const issues = validateCurriculum(baseInput({ modules: [] }));
    expect(issues).toEqual([
      { itemId: "course", message: "Add at least one module before saving" },
    ]);
  });

  it("requires a module title", () => {
    const issues = validateCurriculum(baseInput({ modules: [makeModule({ title: "" })] }));
    expect(issues).toContainEqual({ itemId: "module-1", message: "Module 1 needs a title" });
  });

  it("requires at least one titled lesson per module", () => {
    const issues = validateCurriculum(
      baseInput({ modules: [makeModule({ lessons: [makeLesson({ title: "" })] })] }),
    );
    expect(issues).toContainEqual({
      itemId: "module-1",
      message: `"Module 1" needs at least one titled lesson`,
    });
  });

  it("rejects PREVIOUS_COMPLETE on the very first item", () => {
    const issues = validateCurriculum(
      baseInput({
        modules: [makeModule({ gates: [{ type: "PREVIOUS_COMPLETE" }] })],
      }),
    );
    expect(issues).toContainEqual({
      itemId: "module-1",
      message: `"Previous step complete" can't be used on the very first item`,
    });
  });

  it("allows a QUIZ_PASS gate with nothing further to validate (resolved implicitly by position)", () => {
    const issues = validateCurriculum(
      baseInput({
        modules: [makeModule({ lessons: [makeLesson({ gates: [{ type: "QUIZ_PASS" }] })] })],
      }),
    );
    expect(issues).toEqual([]);
  });

  it("requires a quiz lesson to have questions", () => {
    const issues = validateCurriculum(
      baseInput({
        modules: [
          makeModule({
            lessons: [makeLesson({ title: "Quiz", type: "QUIZ", quiz: { questions: [] } })],
          }),
        ],
      }),
    );
    expect(issues).toContainEqual({ itemId: "lesson-1", message: "Quiz has no questions" });
  });

  it("flags blank prompts, blank options, too-few options, and missing correct answers", () => {
    const issues = validateCurriculum(
      baseInput({
        modules: [
          makeModule({
            lessons: [
              makeLesson({
                title: "Quiz",
                type: "QUIZ",
                quiz: {
                  questions: [
                    { prompt: "", type: "SINGLE", options: [{ id: "a", text: "" }], correct: [] },
                  ],
                },
              }),
            ],
          }),
        ],
      }),
    );
    expect(issues).toContainEqual({ itemId: "lesson-1", message: "Question 1 has no text" });
    expect(issues).toContainEqual({ itemId: "lesson-1", message: "Question 1 has a blank option" });
    expect(issues).toContainEqual({
      itemId: "lesson-1",
      message: "Question 1 needs at least 2 options",
    });
    expect(issues).toContainEqual({
      itemId: "lesson-1",
      message: "Question 1 has no correct answer",
    });
  });

  it("rejects a certificate minimum score when the course has no quiz", () => {
    const issues = validateCurriculum(baseInput({ certificateMinScorePct: 80 }));
    expect(issues).toContainEqual({
      itemId: "course",
      message: "A minimum quiz score is set but the course has no quiz",
    });
  });
});
