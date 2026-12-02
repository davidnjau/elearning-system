import type { GateInput, QuizInput, StudioCourse, StudioModule } from "@centop/contracts";

export type BuilderLessonType = "VIDEO" | "READING" | "ASSIGNMENT" | "QUIZ";
export type BuilderQuiz = QuizInput;
export type BuilderGate = GateInput;

export interface BuilderLesson {
  id?: string;
  title: string;
  type: BuilderLessonType;
  durationMinutes: number;
  isPreview: boolean;
  isRequired: boolean;
  content: string;
  quiz: BuilderQuiz | null;
  gates: BuilderGate[];
}

export interface BuilderModule {
  id?: string;
  title: string;
  summary: string | null;
  lessons: BuilderLesson[];
  gates: BuilderGate[];
}

/// Title starts empty (shown as placeholder text in the input, e.g. "Lesson 1")
/// rather than a real saved value — otherwise the "every module has a titled
/// lesson" publish check is trivially satisfied by an untouched module, and a
/// course with blank placeholder content can reach the catalogue. Confirmed
/// via a QA report that found exactly this.
///
/// `id` is always assigned (a client-generated id for a brand-new lesson,
/// never left undefined) so a gate can reference "this lesson's quiz" by id
/// even before the course has ever been saved — the backend resolves these
/// payload-scoped ids into real database ids on save (see
/// apps/api's studio-course.repository.ts `writeModulesAndGates`).
export function createDefaultLesson(): BuilderLesson {
  return {
    id: crypto.randomUUID(),
    title: "",
    type: "VIDEO",
    durationMinutes: 10,
    isPreview: false,
    isRequired: true,
    content: "",
    quiz: null,
    gates: [],
  };
}

export function createDefaultModule(): BuilderModule {
  return {
    id: crypto.randomUUID(),
    title: "",
    summary: null,
    lessons: [createDefaultLesson()],
    gates: [],
  };
}

export function createDefaultQuiz(): BuilderQuiz {
  return {
    passMarkPct: 70,
    maxAttempts: null,
    cooldownMinutes: 0,
    timeLimitMinutes: null,
    shuffleQuestions: false,
    shuffleOptions: false,
    questionsPerAttempt: null,
    revealAnswers: "AFTER_PASS",
    questions: [],
  };
}

export function fromStudioCourse(course: StudioCourse): BuilderModule[] {
  return course.modules.map((courseModule) => ({
    id: courseModule.id,
    title: courseModule.title,
    summary: courseModule.summary ?? null,
    gates: courseModule.gates,
    lessons: courseModule.lessons.map((lesson) => ({
      id: lesson.id,
      title: lesson.title,
      type: lesson.type,
      durationMinutes: lesson.durationMinutes,
      isPreview: lesson.isPreview,
      isRequired: lesson.isRequired,
      content: lesson.content,
      quiz: lesson.quiz ?? null,
      gates: lesson.gates,
    })),
  }));
}

export function toStudioModules(modules: BuilderModule[]): StudioModule[] {
  return modules.map((courseModule, moduleIndex) => ({
    id: courseModule.id,
    title: courseModule.title,
    summary: courseModule.summary,
    position: moduleIndex,
    gates: courseModule.gates,
    lessons: courseModule.lessons.map((lesson, lessonIndex) => ({
      id: lesson.id,
      title: lesson.title,
      type: lesson.type,
      durationMinutes: lesson.durationMinutes,
      position: lessonIndex,
      isPreview: lesson.isPreview,
      isRequired: lesson.isRequired,
      content: lesson.content,
      quiz: lesson.quiz,
      gates: lesson.gates,
    })),
  }));
}

export function isCurriculumSaveable(modules: BuilderModule[]): boolean {
  return (
    modules.length > 0 &&
    modules.every(
      (courseModule) =>
        courseModule.title.trim().length > 0 &&
        courseModule.lessons.some((lesson) => lesson.title.trim().length > 0),
    )
  );
}

export function totalLessonCount(modules: BuilderModule[]): number {
  return modules.reduce((sum, courseModule) => sum + courseModule.lessons.length, 0);
}

export function totalDurationMinutes(modules: BuilderModule[]): number {
  return modules.reduce(
    (sum, courseModule) =>
      sum +
      courseModule.lessons.reduce((lessonSum, lesson) => lessonSum + lesson.durationMinutes, 0),
    0,
  );
}

export function countUnlockRules(modules: BuilderModule[]): number {
  return modules.reduce(
    (sum, courseModule) =>
      sum +
      courseModule.gates.length +
      courseModule.lessons.reduce((lessonSum, lesson) => lessonSum + lesson.gates.length, 0),
    0,
  );
}

export function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item === undefined) return items;
  next.splice(to, 0, item);
  return next;
}
