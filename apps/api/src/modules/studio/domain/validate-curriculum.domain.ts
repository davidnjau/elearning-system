export interface GateDraft {
  type: "PREVIOUS_COMPLETE" | "QUIZ_PASS" | "INSTRUCTOR_APPROVAL";
}

export interface QuestionDraft {
  prompt: string;
  type: "SINGLE" | "MULTI" | "TRUE_FALSE" | "SHORT_TEXT";
  options: { id: string; text: string }[];
  correct: string[];
}

export interface QuizDraft {
  questions: QuestionDraft[];
}

export interface LessonDraft {
  id: string;
  title: string;
  type: string;
  gates: GateDraft[];
  quiz: QuizDraft | null;
}

export interface ModuleDraft {
  id: string;
  title: string;
  gates: GateDraft[];
  lessons: LessonDraft[];
}

export interface CurriculumValidationInput {
  certificateMinScorePct: number | null;
  modules: ModuleDraft[];
}

export interface ValidationIssue {
  itemId: string;
  message: string;
}

/// A faithful port of ruleProblems/lessonProblems/allProblems from
/// reference/lovable/src/lib/course-builder.ts, adapted to operate over
/// DTOs instead of the reference's mutable in-memory draft shape. Replaces
/// the previous title-only check that used to live inline in
/// studio.service.ts.
export function validateCurriculum(input: CurriculumValidationInput): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (input.modules.length === 0) {
    issues.push({ itemId: "course", message: "Add at least one module before saving" });
    return issues;
  }

  const flat = input.modules.flatMap((module) =>
    module.lessons.map((lesson) => ({ id: lesson.id, type: lesson.type })),
  );

  const hasAnyQuiz = flat.some((item) => item.type === "QUIZ");
  if (input.certificateMinScorePct !== null && !hasAnyQuiz) {
    issues.push({
      itemId: "course",
      message: "A minimum quiz score is set but the course has no quiz",
    });
  }

  input.modules.forEach((courseModule, moduleIndex) => {
    if (courseModule.title.trim().length === 0) {
      issues.push({
        itemId: courseModule.id,
        message: `Module ${String(moduleIndex + 1)} needs a title`,
      });
    }
    const hasTitledLesson = courseModule.lessons.some((lesson) => lesson.title.trim().length > 0);
    if (!hasTitledLesson) {
      issues.push({
        itemId: courseModule.id,
        message: `"${courseModule.title}" needs at least one titled lesson`,
      });
    }

    const isFirstModule = moduleIndex === 0;
    validateGates(courseModule.id, courseModule.gates, isFirstModule, issues);

    courseModule.lessons.forEach((lesson, lessonIndex) => {
      const isFirstLessonOverall = moduleIndex === 0 && lessonIndex === 0;
      validateGates(lesson.id, lesson.gates, isFirstLessonOverall, issues);
      if (lesson.type === "QUIZ") validateQuiz(lesson.id, lesson.quiz, issues);
    });
  });

  return issues;
}

/// QUIZ_PASS has nothing left to validate here — which quiz(zes) it resolves
/// to is computed by position at evaluation time (see
/// evaluate-gates.domain.ts), not chosen by the instructor, so there's no
/// picker value that can be missing or stale.
function validateGates(
  itemId: string,
  gates: GateDraft[],
  isFirstItem: boolean,
  issues: ValidationIssue[],
): void {
  for (const gate of gates) {
    if (gate.type === "PREVIOUS_COMPLETE" && isFirstItem) {
      issues.push({
        itemId,
        message: `"Previous step complete" can't be used on the very first item`,
      });
    }
  }
}

function validateQuiz(lessonId: string, quiz: QuizDraft | null, issues: ValidationIssue[]): void {
  if (!quiz || quiz.questions.length === 0) {
    issues.push({ itemId: lessonId, message: "Quiz has no questions" });
    return;
  }
  quiz.questions.forEach((question, index) => {
    const label = `Question ${String(index + 1)}`;
    if (question.prompt.trim().length === 0) {
      issues.push({ itemId: lessonId, message: `${label} has no text` });
    }
    if (question.options.some((option) => option.text.trim().length === 0)) {
      issues.push({ itemId: lessonId, message: `${label} has a blank option` });
    }
    if ((question.type === "SINGLE" || question.type === "MULTI") && question.options.length < 2) {
      issues.push({ itemId: lessonId, message: `${label} needs at least 2 options` });
    }
    if (question.correct.length === 0) {
      issues.push({ itemId: lessonId, message: `${label} has no correct answer` });
    }
  });
}
