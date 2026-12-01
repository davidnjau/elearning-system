import type { Lesson, Module } from "@centop/db";

export type ModuleWithLessons = Module & { lessons: Lesson[] };

/// Pure functions over real Lesson rows — never a stored/hard-coded total.
/// Fixes the teardown's "16 vs 12 lessons" / "33 vs 42 min" drift bugs.

export function computeModuleCount(modules: ModuleWithLessons[]): number {
  return modules.length;
}

export function computeLessonCount(modules: ModuleWithLessons[]): number {
  return modules.reduce((total, module) => total + module.lessons.length, 0);
}

export function computeDurationMinutes(modules: ModuleWithLessons[]): number {
  return modules.reduce(
    (total, module) =>
      total + module.lessons.reduce((sum, lesson) => sum + lesson.durationMinutes, 0),
    0,
  );
}
