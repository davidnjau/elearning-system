import type { BuilderGate, BuilderLesson, BuilderModule } from "../builder-state.js";

export interface PreviewContext {
  completedLessonIds: ReadonlySet<string>;
  /// Keyed by the QUIZ lesson's own id (there's no separate quiz id in the
  /// preview simulation — a lesson id stands in for its quiz, same as every
  /// other id in this client-only draft).
  quizScoresByLessonId: ReadonlyMap<string, number>;
  approvedGateIds: ReadonlySet<string>;
}

export interface PreviewEvaluation {
  unlocked: boolean;
  reasons: string[];
}

/// Mirrors the API's evaluate-gates.domain.ts — a QUIZ_PASS gate resolves to
/// whichever quiz lesson id(s) the caller passes in `requiredQuizLessonIds`,
/// not a value stored on the gate itself.
function evaluateGateList(
  gates: BuilderGate[],
  previousComplete: boolean,
  requiredQuizLessonIds: string[],
  quizPassMarkByLessonId: ReadonlyMap<string, number>,
  ctx: PreviewContext,
): PreviewEvaluation {
  const reasons: string[] = [];
  for (const gate of gates) {
    if (gate.type === "PREVIOUS_COMPLETE" && !previousComplete) {
      reasons.push("Complete the previous step to unlock.");
    }
    if (gate.type === "QUIZ_PASS") {
      for (const quizLessonId of requiredQuizLessonIds) {
        const best = ctx.quizScoresByLessonId.get(quizLessonId) ?? 0;
        const required = quizPassMarkByLessonId.get(quizLessonId) ?? 70;
        if (best < required) {
          reasons.push(`Pass the required quiz with ${String(required)}% or more.`);
        }
      }
    }
    if (gate.type === "INSTRUCTOR_APPROVAL") {
      const gateId = gate.id;
      if (!gateId || !ctx.approvedGateIds.has(gateId)) {
        reasons.push("Instructor approval is required to unlock.");
      }
    }
  }
  return { unlocked: reasons.length === 0, reasons };
}

function quizLessonIdsOf(lessons: BuilderLesson[]): string[] {
  return lessons
    .filter((lesson): lesson is BuilderLesson & { id: string } => Boolean(lesson.id))
    .filter((lesson) => lesson.type === "QUIZ")
    .map((lesson) => lesson.id);
}

/// Pure client-side simulation of GateService.evaluateCourse (API) — no
/// server round trip, no real learner data written. Mirrors the same
/// module-locks-every-lesson-inside-it and previous-required-lesson-in-
/// course-order rules as the real backend evaluator.
export function evaluatePreviewCourse(
  modules: BuilderModule[],
  ctx: PreviewContext,
): {
  moduleEvaluations: Map<string, PreviewEvaluation>;
  lessonEvaluations: Map<string, PreviewEvaluation>;
} {
  const moduleEvaluations = new Map<string, PreviewEvaluation>();
  const lessonEvaluations = new Map<string, PreviewEvaluation>();

  const quizPassMarkByLessonId = new Map(
    modules
      .flatMap((module) => module.lessons)
      .filter((lesson): lesson is BuilderLesson & { id: string } =>
        Boolean(lesson.id && lesson.quiz),
      )
      .map((lesson) => [lesson.id, lesson.quiz?.passMarkPct ?? 70] as const),
  );

  let previousModuleRequiredComplete = true;
  let previousLessonRequiredComplete = true;
  let previousModuleQuizLessonIds: string[] = [];
  let precedingQuizLessonId: string | null = null;

  for (const module of modules) {
    const moduleEval = evaluateGateList(
      module.gates,
      previousModuleRequiredComplete,
      previousModuleQuizLessonIds,
      quizPassMarkByLessonId,
      ctx,
    );
    if (module.id) moduleEvaluations.set(module.id, moduleEval);

    for (const lesson of module.lessons) {
      const lessonEval = moduleEval.unlocked
        ? evaluateGateList(
            lesson.gates,
            previousLessonRequiredComplete,
            precedingQuizLessonId ? [precedingQuizLessonId] : [],
            quizPassMarkByLessonId,
            ctx,
          )
        : moduleEval;
      if (lesson.id) lessonEvaluations.set(lesson.id, lessonEval);

      if (lesson.isRequired && lesson.id) {
        previousLessonRequiredComplete = ctx.completedLessonIds.has(lesson.id);
      }
      if (lesson.type === "QUIZ" && lesson.id) {
        precedingQuizLessonId = lesson.id;
      }
    }

    previousModuleQuizLessonIds = quizLessonIdsOf(module.lessons);

    const requiredLessons = module.lessons.filter((lesson) => lesson.isRequired);
    previousModuleRequiredComplete =
      requiredLessons.length === 0 ||
      requiredLessons.every((lesson) => lesson.id && ctx.completedLessonIds.has(lesson.id));
  }

  return { moduleEvaluations, lessonEvaluations };
}
