export const lessonTypes = ["Reading", "Video", "Quiz", "Assignment", "Live"] as const;
export type LessonType = (typeof lessonTypes)[number];

export type QuizOption = { id: string; text: string };
export type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
  correctOptionId: string;
};
export type Quiz = { passMark: number; questions: QuizQuestion[] };
export type UnlockRule = {
  previousComplete: boolean;
  requireQuiz: boolean;
  quizLessonId: string | null;
  minimumScore: number;
  instructorApproval: boolean;
  note: string;
};
export type DraftLesson = {
  id: string;
  title: string;
  type: LessonType;
  duration: number;
  quiz: Quiz;
  unlock: UnlockRule;
};
export type DraftModule = {
  id: string;
  title: string;
  summary: string;
  lessons: DraftLesson[];
  unlock: UnlockRule;
};
export type CourseDraft = {
  id: string;
  title: string;
  category: string;
  format: string;
  price: number;
  modules: DraftModule[];
};
export type RuleTarget = { moduleId: string; lessonId?: string };

let idSequence = 0;
export function freshId(prefix: string) {
  idSequence += 1;
  return `${prefix}-${Date.now()}-${idSequence}`;
}

export function emptyUnlockRule(): UnlockRule {
  return {
    previousComplete: false,
    requireQuiz: false,
    quizLessonId: null,
    minimumScore: 70,
    instructorApproval: false,
    note: "",
  };
}

export function createQuiz(id = freshId("quiz")): Quiz {
  const firstOption = `${id}-option-1`;
  return {
    passMark: 70,
    questions: [
      {
        id: `${id}-question-1`,
        prompt: "New question",
        options: [
          { id: firstOption, text: "Option 1" },
          { id: `${id}-option-2`, text: "Option 2" },
        ],
        correctOptionId: firstOption,
      },
    ],
  };
}

export function createLesson(title = "Lesson 1", id = freshId("lesson")): DraftLesson {
  return {
    id,
    title,
    type: "Reading",
    duration: 10,
    quiz: createQuiz(`${id}-quiz`),
    unlock: emptyUnlockRule(),
  };
}

export function createModule(title = "Module 1", id = freshId("module")): DraftModule {
  return {
    id,
    title,
    summary: "",
    lessons: [createLesson("Lesson 1", `${id}-lesson-1`)],
    unlock: emptyUnlockRule(),
  };
}

export function createEmptyCourse(id = "new-course"): CourseDraft {
  return {
    id,
    title: "",
    category: "Agriculture",
    format: "Self-paced",
    price: 0,
    modules: [createModule("Module 1", "module-1")],
  };
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const destination = index + direction;
  if (index < 0 || destination < 0 || destination >= items.length) return items;
  const next = [...items];
  const [item] = next.splice(index, 1);
  if (item === undefined) return items;
  next.splice(destination, 0, item);
  return next;
}

function cloneQuiz(quiz: Quiz, idPrefix: string): Quiz {
  return {
    passMark: quiz.passMark,
    questions: quiz.questions.map((question, questionIndex) => {
      const questionId = `${idPrefix}-question-${questionIndex + 1}`;
      const options = question.options.map((option, optionIndex) => ({
        ...option,
        id: `${questionId}-option-${optionIndex + 1}`,
      }));
      const correctIndex = Math.max(
        0,
        question.options.findIndex((option) => option.id === question.correctOptionId),
      );
      return {
        ...question,
        id: questionId,
        options,
        correctOptionId: options[correctIndex]?.id ?? options[0]?.id ?? "",
      };
    }),
  };
}

function cloneLesson(lesson: DraftLesson, id: string): DraftLesson {
  return {
    ...lesson,
    id,
    title: `${lesson.title} copy`,
    quiz: cloneQuiz(lesson.quiz, `${id}-quiz`),
    unlock: { ...lesson.unlock },
  };
}

export function duplicateLesson(modules: DraftModule[], moduleId: string, lessonId: string) {
  return modules.map((module) => {
    if (module.id !== moduleId) return module;
    const index = module.lessons.findIndex((lesson) => lesson.id === lessonId);
    const lesson = module.lessons[index];
    if (!lesson) return module;
    const lessons = [...module.lessons];
    lessons.splice(index + 1, 0, cloneLesson(lesson, freshId("lesson")));
    return { ...module, lessons };
  });
}

export function duplicateModule(modules: DraftModule[], moduleId: string) {
  const index = modules.findIndex((module) => module.id === moduleId);
  const module = modules[index];
  if (!module) return modules;
  const id = freshId("module");
  const copy: DraftModule = {
    ...module,
    id,
    title: `${module.title} copy`,
    unlock: { ...module.unlock },
    lessons: module.lessons.map((lesson, lessonIndex) => {
      const cloned = cloneLesson(lesson, `${id}-lesson-${lessonIndex + 1}`);
      return { ...cloned, title: lesson.title };
    }),
  };
  const next = [...modules];
  next.splice(index + 1, 0, copy);
  return next;
}

export function flattenLessons(modules: DraftModule[]) {
  return modules.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson, lessonIndex) => ({ module, lesson, moduleIndex, lessonIndex })),
  );
}

function targetPosition(modules: DraftModule[], target: RuleTarget) {
  const flattened = flattenLessons(modules);
  if (target.lessonId) return flattened.findIndex((item) => item.lesson.id === target.lessonId);
  const moduleIndex = modules.findIndex((module) => module.id === target.moduleId);
  if (moduleIndex < 0) return -1;
  return modules.slice(0, moduleIndex).reduce((total, module) => total + module.lessons.length, 0);
}

export function earlierQuizLessons(modules: DraftModule[], target: RuleTarget) {
  const position = targetPosition(modules, target);
  return flattenLessons(modules)
    .filter((item, index) => index < position && item.lesson.type === "Quiz")
    .map((item) => item.lesson);
}

export function unlockRuleError(modules: DraftModule[], target: RuleTarget, rule: UnlockRule) {
  if (!rule.requireQuiz) return null;
  if (!rule.quizLessonId) return "Choose an earlier quiz lesson for this unlock rule.";
  const flattened = flattenLessons(modules);
  const quizIndex = flattened.findIndex((item) => item.lesson.id === rule.quizLessonId);
  if (quizIndex < 0) return "The selected quiz was removed. Choose another earlier quiz.";
  const quiz = flattened[quizIndex]?.lesson;
  if (quiz?.type !== "Quiz") return "The selected lesson is no longer a quiz. Choose another quiz.";
  if (quizIndex >= targetPosition(modules, target))
    return "The selected quiz must appear before this locked item.";
  return null;
}

export function unlockRuleChips(modules: DraftModule[], rule: UnlockRule) {
  const chips: string[] = [];
  if (rule.previousComplete) chips.push("Previous step complete");
  if (rule.requireQuiz) {
    const quiz = flattenLessons(modules).find(
      (item) => item.lesson.id === rule.quizLessonId,
    )?.lesson;
    chips.push(`Pass ${quiz?.title ?? "selected quiz"} · ${rule.minimumScore}%`);
  }
  if (rule.instructorApproval) chips.push("Instructor approval");
  return chips;
}

export function formatModuleLessonCount(modules: number, lessons: number) {
  return `${modules} ${modules === 1 ? "module" : "modules"} · ${lessons} ${lessons === 1 ? "lesson" : "lessons"}`;
}
