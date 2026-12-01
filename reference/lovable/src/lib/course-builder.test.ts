import { describe, expect, it } from "vitest";
import {
  createEmptyCourse,
  createLesson,
  createModule,
  duplicateLesson,
  duplicateModule,
  earlierQuizLessons,
  formatModuleLessonCount,
  moveItem,
  unlockRuleError,
} from "./course-builder";

function courseWithQuizBeforeLesson() {
  const course = createEmptyCourse();
  const first = course.modules[0];
  if (!first) throw new Error("Missing module");
  const quiz = { ...createLesson("Soil basics quiz", "quiz-soil"), type: "Quiz" as const };
  const locked = createLesson("Apply soil learning", "lesson-apply");
  locked.unlock = {
    ...locked.unlock,
    requireQuiz: true,
    quizLessonId: quiz.id,
    minimumScore: quiz.quiz.passMark,
  };
  first.lessons = [quiz, locked];
  return { course, quiz, locked };
}

describe("instructor course builder", () => {
  it("creates quizzes with a 70% pass mark", () => {
    const { quiz } = courseWithQuizBeforeLesson();
    expect(quiz.quiz.passMark).toBe(70);
  });
  it("lists only quiz lessons before the locked item", () => {
    const { course, quiz, locked } = courseWithQuizBeforeLesson();
    expect(
      earlierQuizLessons(course.modules, {
        moduleId: course.modules[0]?.id ?? "",
        lessonId: locked.id,
      }).map((lesson) => lesson.id),
    ).toEqual([quiz.id]);
  });
  it("reports a selected quiz moved below the locked item", () => {
    const { course, locked } = courseWithQuizBeforeLesson();
    const first = course.modules[0];
    if (!first) throw new Error("Missing module");
    first.lessons = moveItem(first.lessons, 0, 1);
    expect(
      unlockRuleError(course.modules, { moduleId: first.id, lessonId: locked.id }, locked.unlock),
    ).toBe("The selected quiz must appear before this locked item.");
  });
  it("reports a selected quiz that has been removed", () => {
    const { course, quiz, locked } = courseWithQuizBeforeLesson();
    const first = course.modules[0];
    if (!first) throw new Error("Missing module");
    first.lessons = first.lessons.filter((lesson) => lesson.id !== quiz.id);
    expect(
      unlockRuleError(course.modules, { moduleId: first.id, lessonId: locked.id }, locked.unlock),
    ).toBe("The selected quiz was removed. Choose another earlier quiz.");
  });
  it("duplicates lessons and modules with distinct item IDs", () => {
    const course = createEmptyCourse();
    const module = course.modules[0];
    const lesson = module?.lessons[0];
    if (!module || !lesson) throw new Error("Missing sample builder items");
    const withLessonCopy = duplicateLesson(course.modules, module.id, lesson.id);
    expect(withLessonCopy[0]?.lessons).toHaveLength(2);
    expect(withLessonCopy[0]?.lessons[1]?.id).not.toBe(lesson.id);
    const withModuleCopy = duplicateModule(course.modules, module.id);
    expect(withModuleCopy).toHaveLength(2);
    expect(withModuleCopy[1]?.id).not.toBe(module.id);
  });
  it("uses correct singular and plural labels", () => {
    expect(formatModuleLessonCount(1, 1)).toBe("1 module · 1 lesson");
    expect(formatModuleLessonCount(2, 3)).toBe("2 modules · 3 lessons");
  });
});
