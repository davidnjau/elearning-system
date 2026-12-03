import type { Gate } from "@centop/db";
import { Injectable } from "@nestjs/common";

import {
  evaluateGatesForTarget,
  type GateEvaluation,
  type GateInput,
} from "../domain/evaluate-gates.domain.js";
import { GateRepository } from "../repositories/gate.repository.js";
import { QuizAttemptRepository } from "../repositories/quiz-attempt.repository.js";
import { QuizRepository } from "../repositories/quiz.repository.js";
import {
  UnlockRequestRepository,
  type UnlockRequestState,
} from "../repositories/unlock-request.repository.js";

export interface GateCourseLesson {
  id: string;
  isRequired: boolean;
  type: string;
  quizId: string | null;
}

export interface GateCourseModule {
  id: string;
  lessons: GateCourseLesson[];
}

export interface CourseGateEvaluation {
  moduleEvaluations: Map<string, GateEvaluation>;
  lessonEvaluations: Map<string, GateEvaluation>;
}

function groupBy<T>(items: T[], keyFn: (item: T) => string | null): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = keyFn(item);
    if (key === null) continue;
    const list = map.get(key);
    if (list) list.push(item);
    else map.set(key, [item]);
  }
  return map;
}

function toDomainGates(gates: Gate[]): GateInput[] {
  return gates.map((gate) => ({ id: gate.id, type: gate.type }));
}

function quizIdsOf(lessons: GateCourseLesson[]): string[] {
  return lessons
    .filter((lesson): lesson is GateCourseLesson & { quizId: string } => lesson.quizId !== null)
    .filter((lesson) => lesson.type === "QUIZ")
    .map((lesson) => lesson.quizId);
}

@Injectable()
export class GateService {
  constructor(
    private readonly gateRepository: GateRepository,
    private readonly quizRepository: QuizRepository,
    private readonly quizAttemptRepository: QuizAttemptRepository,
    private readonly unlockRequestRepository: UnlockRequestRepository,
  ) {}

  /// Evaluates every module's and lesson's gates for a whole course in one
  /// pass (batched reads, no N+1 queries) — the practical, single-entrypoint
  /// equivalent of calling the spec's per-target evaluateGates() once per
  /// module/lesson. A module gate locks every lesson inside it; a lesson
  /// must additionally pass its own gates. PREVIOUS_COMPLETE walks the
  /// previous-module's required-lesson completion (module scope) or the
  /// nearest earlier required lesson in course order (lesson scope).
  async evaluateCourse(
    enrollment: { id: string } | null,
    modules: GateCourseModule[],
    completedLessonIds: ReadonlySet<string>,
  ): Promise<CourseGateEvaluation> {
    const moduleIds = modules.map((module) => module.id);
    const lessonIds = modules.flatMap((module) => module.lessons.map((lesson) => lesson.id));

    const [moduleGates, lessonGates] = await Promise.all([
      this.gateRepository.findByModuleIds(moduleIds),
      this.gateRepository.findByLessonIds(lessonIds),
    ]);
    const allGates = [...moduleGates, ...lessonGates];

    // Every QUIZ-type lesson's quiz is a potential resolution target (nearest
    // preceding quiz for a lesson gate, or a previous module's quizzes for a
    // module gate) — collect them all up front rather than deriving the set
    // from gates, since gates no longer carry a quizId themselves.
    const quizIds = [...new Set(quizIdsOf(modules.flatMap((module) => module.lessons)))];
    const approvalGateIds = allGates
      .filter((gate) => gate.type === "INSTRUCTOR_APPROVAL")
      .map((gate) => gate.id);

    const [quizPassMarkByQuizId, bestQuizScoreByQuizId, unlockRequestByGateId] = await Promise.all([
      this.quizRepository.findPassMarksByIds(quizIds),
      enrollment
        ? this.quizAttemptRepository.findBestScoresForEnrollment(enrollment.id, quizIds)
        : Promise.resolve(new Map<string, number>()),
      enrollment
        ? this.unlockRequestRepository.findByEnrollmentAndGateIds(enrollment.id, approvalGateIds)
        : Promise.resolve(new Map<string, UnlockRequestState>()),
    ]);

    const gatesByModuleId = groupBy(moduleGates, (gate) => gate.moduleId);
    const gatesByLessonId = groupBy(lessonGates, (gate) => gate.lessonId);

    const moduleEvaluations = new Map<string, GateEvaluation>();
    const lessonEvaluations = new Map<string, GateEvaluation>();

    let previousModuleRequiredComplete = true;
    let previousLessonRequiredComplete = true;
    /// Quiz ids belonging to the module immediately before the one currently
    /// being evaluated — what a module-level "pass the previous module's
    /// quizzes" gate resolves to.
    let previousModuleQuizIds: string[] = [];
    /// The most recent QUIZ-type lesson's quiz id seen so far, in flattened
    /// course order — what a lesson-level "pass a quiz" gate resolves to.
    let precedingQuizId: string | null = null;

    for (const module of modules) {
      const moduleEval = evaluateGatesForTarget({
        gates: toDomainGates(gatesByModuleId.get(module.id) ?? []),
        previousRequiredComplete: previousModuleRequiredComplete,
        requiredQuizIds: previousModuleQuizIds,
        bestQuizScoreByQuizId,
        quizPassMarkByQuizId,
        unlockRequestByGateId,
      });
      moduleEvaluations.set(module.id, moduleEval);

      for (const lesson of module.lessons) {
        const lessonEval = moduleEval.unlocked
          ? evaluateGatesForTarget({
              gates: toDomainGates(gatesByLessonId.get(lesson.id) ?? []),
              previousRequiredComplete: previousLessonRequiredComplete,
              requiredQuizIds: precedingQuizId ? [precedingQuizId] : [],
              bestQuizScoreByQuizId,
              quizPassMarkByQuizId,
              unlockRequestByGateId,
            })
          : moduleEval;
        lessonEvaluations.set(lesson.id, lessonEval);

        if (lesson.isRequired) {
          previousLessonRequiredComplete = completedLessonIds.has(lesson.id);
        }
        if (lesson.type === "QUIZ" && lesson.quizId) {
          precedingQuizId = lesson.quizId;
        }
      }

      previousModuleQuizIds = quizIdsOf(module.lessons);

      const requiredLessons = module.lessons.filter((lesson) => lesson.isRequired);
      previousModuleRequiredComplete =
        requiredLessons.length === 0 ||
        requiredLessons.every((lesson) => completedLessonIds.has(lesson.id));
    }

    return { moduleEvaluations, lessonEvaluations };
  }
}
