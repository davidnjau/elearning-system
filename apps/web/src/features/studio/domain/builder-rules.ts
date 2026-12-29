import { randomId } from "../../../lib/random-id.js";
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

/// Fixed label per gate type — which quiz(zes) a QUIZ_PASS gate resolves to
/// is computed by position at evaluation time (see the API's
/// evaluate-gates.domain.ts), not chosen by the instructor, so there's
/// nothing dynamic to look up here.
const GATE_LABEL: Record<BuilderGate["type"], string> = {
  PREVIOUS_COMPLETE: "Previous step complete",
  QUIZ_PASS: "Pass a quiz",
  INSTRUCTOR_APPROVAL: "Instructor approval",
};

export function gateChip(gate: BuilderGate): string {
  return GATE_LABEL[gate.type];
}

export function gateChips(gates: BuilderGate[]): string[] {
  return gates.map((gate) => gateChip(gate));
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
    module.lessons.forEach((lesson) => {
      if (!lesson.id) return;
      for (const message of lessonProblems(lesson)) {
        problems.push({ itemId: lesson.id, message });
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
    id: randomId(),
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
    id: randomId(),
    title: `${module.title} copy`,
    gates: module.gates.map((gate) => ({ ...gate, id: undefined })),
    lessons: module.lessons.map((lesson) => ({ ...cloneLesson(lesson), title: lesson.title })),
  };
  const next = [...modules];
  next.splice(index + 1, 0, copy);
  return next;
}

export { createDefaultQuiz };
