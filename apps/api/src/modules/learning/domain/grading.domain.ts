export interface GradableQuestion {
  id: string;
  type: "SINGLE" | "MULTI" | "TRUE_FALSE" | "SHORT_TEXT";
  correct: string[];
  points: number;
}

export interface QuestionGradeResult {
  questionId: string;
  pointsEarned: number;
  pointsAvailable: number;
  isCorrect: boolean;
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/// Grading is server-side only — never trust a client-submitted score.
/// SINGLE/TRUE_FALSE: all-or-nothing single selection. MULTI: full points
/// only for an exact matching set, no partial credit. SHORT_TEXT: matches
/// any accepted answer after trim + lowercase + whitespace collapse.
export function gradeQuestion(
  question: GradableQuestion,
  submittedAnswer: string[] | undefined,
): QuestionGradeResult {
  const submitted = submittedAnswer ?? [];
  let isCorrect: boolean;

  if (question.type === "SHORT_TEXT") {
    const accepted = question.correct.map(normalizeText);
    isCorrect = submitted.some((answer) => accepted.includes(normalizeText(answer)));
  } else if (question.type === "MULTI") {
    const correctSet = new Set(question.correct);
    const submittedSet = new Set(submitted);
    isCorrect =
      correctSet.size === submittedSet.size && [...correctSet].every((id) => submittedSet.has(id));
  } else {
    isCorrect = submitted.length === 1 && question.correct.includes(submitted[0] ?? "");
  }

  return {
    questionId: question.id,
    pointsEarned: isCorrect ? question.points : 0,
    pointsAvailable: question.points,
    isCorrect,
  };
}

export function gradeAttempt(
  questions: GradableQuestion[],
  answers: Record<string, string[]>,
): { results: QuestionGradeResult[]; scorePct: number } {
  const results = questions.map((question) => gradeQuestion(question, answers[question.id]));
  const earned = results.reduce((sum, result) => sum + result.pointsEarned, 0);
  const available = results.reduce((sum, result) => sum + result.pointsAvailable, 0);
  const scorePct = available > 0 ? Math.round((earned / available) * 100) : 0;
  return { results, scorePct };
}
