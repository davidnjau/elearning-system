import type { BuilderGate, BuilderModule } from "../builder-state.js";

export interface PreviewContext {
  completedLessonIds: ReadonlySet<string>;
  quizScoresByLessonId: ReadonlyMap<string, number>;
  approvedGateIds: ReadonlySet<string>;
}

export interface PreviewEvaluation {
  unlocked: boolean;
  reasons: string[];
}

function evaluateGateList(
  gates: BuilderGate[],
  previousComplete: boolean,
  ctx: PreviewContext,
): PreviewEvaluation {
  const reasons: string[] = [];
  for (const gate of gates) {
    if (gate.type === "PREVIOUS_COMPLETE" && !previousComplete) {
      reasons.push("Complete the previous step to unlock.");
    }
    if (gate.type === "QUIZ_PASS" && gate.quizId) {
      const best = ctx.quizScoresByLessonId.get(gate.quizId) ?? 0;
      const required = gate.minScorePct ?? 70;
      if (best < required) {
        reasons.push(`Pass the required quiz with ${String(required)}% or more.`);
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

  let previousModuleRequiredComplete = true;
  let previousLessonRequiredComplete = true;

  for (const module of modules) {
    const moduleEval = evaluateGateList(module.gates, previousModuleRequiredComplete, ctx);
    if (module.id) moduleEvaluations.set(module.id, moduleEval);

    for (const lesson of module.lessons) {
      const lessonEval = moduleEval.unlocked
        ? evaluateGateList(lesson.gates, previousLessonRequiredComplete, ctx)
        : moduleEval;
      if (lesson.id) lessonEvaluations.set(lesson.id, lessonEval);

      if (lesson.isRequired && lesson.id) {
        previousLessonRequiredComplete = ctx.completedLessonIds.has(lesson.id);
      }
    }

    const requiredLessons = module.lessons.filter((lesson) => lesson.isRequired);
    previousModuleRequiredComplete =
      requiredLessons.length === 0 ||
      requiredLessons.every((lesson) => lesson.id && ctx.completedLessonIds.has(lesson.id));
  }

  return { moduleEvaluations, lessonEvaluations };
}
