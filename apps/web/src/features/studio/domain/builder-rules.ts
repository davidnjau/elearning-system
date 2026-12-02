import type { BuilderGate, BuilderLesson, BuilderModule, BuilderQuiz } from "../builder-state.js";
import { createDefaultLesson, createDefaultQuiz } from "../builder-state.js";

export interface FlattenedLesson {
  module: BuilderModule;
  lesson: BuilderLesson;
  moduleIndex: number;
  lessonIndex: number;
}

export function flattenLessons(modules: BuilderModule[]): FlattenedLesson[] {
  return modules.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson, lessonIndex) => ({ module, lesson, moduleIndex, lessonIndex })),
  );
}

export interface RuleTarget {
  moduleId: string;
  lessonId?: string;
}

/// A module target's position is "before its first lesson" — matches the
/// reference's targetPosition, adapted to use ids instead of array indices.
function targetPosition(modules: BuilderModule[], target: RuleTarget): number {
  const flattened = flattenLessons(modules);
  if (target.lessonId) {
    return flattened.findIndex((item) => item.lesson.id === target.lessonId);
  }
  const moduleIndex = modules.findIndex((module) => module.id === target.moduleId);
  if (moduleIndex < 0) return -1;
  return modules.slice(0, moduleIndex).reduce((total, module) => total + module.lessons.length, 0);
}

/// Quiz lessons that appear strictly before the given target — the only
/// valid choices for a QUIZ_PASS gate's dropdown.
export function earlierQuizzes(modules: BuilderModule[], target: RuleTarget): BuilderLesson[] {
  const position = targetPosition(modules, target);
  return flattenLessons(modules)
    .filter((item, index) => index < position && item.lesson.type === "QUIZ")
    .map((item) => item.lesson);
}

/// Client-side instant-feedback mirror of the server's
/// validate-curriculum.domain.ts QUIZ_PASS checks — ported from
/// reference/lovable/src/lib/course-builder.ts's unlockRuleError.
export function unlockRuleError(
  modules: BuilderModule[],
  target: RuleTarget,
  gate: BuilderGate,
): string | null {
  if (gate.type !== "QUIZ_PASS") return null;
  if (!gate.quizId) return "Choose an earlier quiz lesson for this unlock rule.";
  const flattened = flattenLessons(modules);
  const quizIndex = flattened.findIndex((item) => item.lesson.id === gate.quizId);
  if (quizIndex < 0) return "The selected quiz was removed. Choose another earlier quiz.";
  const quiz = flattened[quizIndex]?.lesson;
  if (quiz?.type !== "QUIZ") return "The selected lesson is no longer a quiz. Choose another quiz.";
  if (quizIndex >= targetPosition(modules, target)) {
    return "The selected quiz must appear before this locked item.";
  }
  if (gate.minScorePct !== null && gate.minScorePct !== undefined) {
    if (gate.minScorePct < 1 || gate.minScorePct > 100) {
      return "Minimum score must be between 1 and 100.";
    }
  }
  return null;
}

/// Human-readable summary of one gate, for the row's lock chips.
export function gateChip(modules: BuilderModule[], gate: BuilderGate): string {
  if (gate.type === "PREVIOUS_COMPLETE") return "Previous step complete";
  if (gate.type === "INSTRUCTOR_APPROVAL") return "Instructor approval";
  const quiz = flattenLessons(modules).find((item) => item.lesson.id === gate.quizId)?.lesson;
  const minScore = gate.minScorePct ?? quiz?.quiz?.passMarkPct ?? 70;
  const quizTitle = quiz?.title.trim();
  return `Pass ${quizTitle && quizTitle.length > 0 ? quizTitle : "selected quiz"} · ${String(minScore)}%`;
}

export function gateChips(modules: BuilderModule[], gates: BuilderGate[]): string[] {
  return gates.map((gate) => gateChip(modules, gate));
}

/// All unlock-rule problems for one item's gates, flattened to plain
/// strings — the row's "Needs attention" indicator sums these across every
/// gate on every item.
export function ruleProblems(
  modules: BuilderModule[],
  target: RuleTarget,
  gates: BuilderGate[],
): string[] {
  return gates.flatMap((gate) => {
    const error = unlockRuleError(modules, target, gate);
    return error ? [error] : [];
  });
}

export function lessonProblems(lesson: BuilderLesson): string[] {
  const problems: string[] = [];
  if (lesson.title.trim().length === 0) problems.push("Lesson needs a title");
  if (lesson.type === "QUIZ") {
    if (!lesson.quiz || lesson.quiz.questions.length === 0) {
      problems.push("Quiz has no questions");
    } else {
      lesson.quiz.questions.forEach((question, index) => {
        const label = `Question ${String(index + 1)}`;
        if (question.prompt.trim().length === 0) problems.push(`${label} has no text`);
        if (question.options.some((option) => option.text.trim().length === 0)) {
          problems.push(`${label} has a blank option`);
        }
        if (
          (question.type === "SINGLE" || question.type === "MULTI") &&
          question.options.length < 2
        ) {
          problems.push(`${label} needs at least 2 options`);
        }
        if (question.correct.length === 0) problems.push(`${label} has no correct answer`);
      });
    }
  }
  return problems;
}

export function allProblems(modules: BuilderModule[]): { itemId: string; message: string }[] {
  const problems: { itemId: string; message: string }[] = [];
  modules.forEach((module, moduleIndex) => {
    if (module.title.trim().length === 0 && module.id) {
      problems.push({
        itemId: module.id,
        message: `Module ${String(moduleIndex + 1)} needs a title`,
      });
    }
    if (module.id) {
      for (const message of ruleProblems(modules, { moduleId: module.id }, module.gates)) {
        problems.push({ itemId: module.id, message });
      }
    }
    module.lessons.forEach((lesson) => {
      if (!lesson.id) return;
      for (const message of lessonProblems(lesson)) {
        problems.push({ itemId: lesson.id, message });
      }
      if (module.id) {
        for (const message of ruleProblems(
          modules,
          { moduleId: module.id, lessonId: lesson.id },
          lesson.gates,
        )) {
          problems.push({ itemId: lesson.id, message });
        }
      }
    });
  });
  return problems;
}

function cloneQuiz(quiz: BuilderQuiz | null): BuilderQuiz | null {
  if (!quiz) return null;
  return {
    ...quiz,
    questions: quiz.questions.map((question) => ({
      ...question,
      options: question.options.map((option) => ({ ...option })),
      correct: [...question.correct],
    })),
  };
}

function cloneLesson(lesson: BuilderLesson): BuilderLesson {
  return {
    ...createDefaultLesson(),
    ...lesson,
    id: crypto.randomUUID(),
    title: `${lesson.title} copy`,
    quiz: cloneQuiz(lesson.quiz),
    gates: lesson.gates.map((gate) => ({ ...gate, id: undefined })),
  };
}

export function duplicateLesson(
  modules: BuilderModule[],
  moduleId: string,
  lessonId: string,
): BuilderModule[] {
  return modules.map((module) => {
    if (module.id !== moduleId) return module;
    const index = module.lessons.findIndex((lesson) => lesson.id === lessonId);
    const lesson = module.lessons[index];
    if (!lesson) return module;
    const lessons = [...module.lessons];
    lessons.splice(index + 1, 0, cloneLesson(lesson));
    return { ...module, lessons };
  });
}

export function duplicateModule(modules: BuilderModule[], moduleId: string): BuilderModule[] {
  const index = modules.findIndex((module) => module.id === moduleId);
  const module = modules[index];
  if (!module) return modules;
  const copy: BuilderModule = {
    ...module,
    id: crypto.randomUUID(),
    title: `${module.title} copy`,
    gates: module.gates.map((gate) => ({ ...gate, id: undefined })),
    lessons: module.lessons.map((lesson) => ({ ...cloneLesson(lesson), title: lesson.title })),
  };
  const next = [...modules];
  next.splice(index + 1, 0, copy);
  return next;
}

export { createDefaultQuiz };
