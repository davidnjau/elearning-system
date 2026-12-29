import type {
  CertificateMode,
  StudioLessonPatch,
  StudioModule,
  StudioModulePatch,
} from "@centop/contracts";
import type { Lesson, Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";
import { slugify } from "../domain/slugify.js";

const studioCourseInclude = {
  category: true,
  versions: {
    orderBy: { version: "desc" },
    take: 1,
    include: {
      modules: {
        orderBy: { position: "asc" },
        include: {
          gates: true,
          lessons: {
            orderBy: { position: "asc" },
            include: {
              gates: true,
              quiz: { include: { questions: { orderBy: { position: "asc" } } } },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.CourseInclude;

export type StudioCourseRecord = Prisma.CourseGetPayload<{ include: typeof studioCourseInclude }>;

type ModuleWithLessons = Prisma.ModuleGetPayload<{ include: { lessons: true } }>;

function buildGateCreateInput(
  gate: StudioModule["gates"][number],
  target: { targetType: "MODULE"; moduleId: string } | { targetType: "LESSON"; lessonId: string },
): Prisma.GateCreateManyInput {
  return {
    targetType: target.targetType,
    moduleId: target.targetType === "MODULE" ? target.moduleId : null,
    lessonId: target.targetType === "LESSON" ? target.lessonId : null,
    type: gate.type,
    position: gate.position,
  };
}

@Injectable()
export class StudioCourseRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByIdForInstructor(
    courseId: string,
    instructorUserId: string,
  ): Promise<StudioCourseRecord | null> {
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: studioCourseInclude,
    });
    if (course?.instructorUserId !== instructorUserId) return null;
    return course;
  }

  listForInstructor(instructorUserId: string): Promise<StudioCourseRecord[]> {
    return this.prisma.course.findMany({
      where: { instructorUserId },
      include: studioCourseInclude,
      orderBy: { updatedAt: "desc" },
    });
  }

  private async uniqueSlug(title: string): Promise<string> {
    const base = slugify(title);
    let candidate = base;
    let suffix = 2;
    // Small instructor-created catalogue — a loop is simpler and plenty fast.
    while (await this.prisma.course.findUnique({ where: { slug: candidate } })) {
      candidate = `${base}-${String(suffix)}`;
      suffix += 1;
    }
    return candidate;
  }

  async create(
    instructorUserId: string,
    categoryId: string,
    input: {
      title: string;
      description: string;
      format: "SELF_PACED" | "LIVE" | "HYBRID";
      priceMinor: number;
      certificateMode: CertificateMode;
      certificateMinScorePct: number | null;
      thumbnailUrl?: string | null;
    },
    modules: StudioModule[],
  ): Promise<StudioCourseRecord> {
    const slug = await this.uniqueSlug(input.title);

    const courseId = await this.prisma.$transaction(async (tx) => {
      const course = await tx.course.create({
        data: {
          slug,
          title: input.title,
          description: input.description,
          categoryId,
          instructorUserId,
          level: "INTRODUCTORY",
          format: input.format,
          priceMinor: input.priceMinor,
          isFree: input.priceMinor === 0,
          status: "DRAFT",
          certificateMode: input.certificateMode,
          certificateMinScorePct: input.certificateMinScorePct,
          thumbnailUrl: input.thumbnailUrl,
          versions: { create: { version: 1 } },
        },
        include: { versions: true },
      });
      const versionId = course.versions[0]?.id;
      if (versionId) {
        await this.writeModules(tx, versionId, modules, []);
      }
      return course.id;
    });

    return this.prisma.course.findUniqueOrThrow({
      where: { id: courseId },
      include: studioCourseInclude,
    });
  }

  async updateSettings(
    courseId: string,
    categoryId: string,
    input: {
      title: string;
      description: string;
      format: "SELF_PACED" | "LIVE" | "HYBRID";
      priceMinor: number;
      certificateMode: CertificateMode;
      certificateMinScorePct: number | null;
      thumbnailUrl?: string | null;
    },
  ): Promise<void> {
    await this.prisma.course.update({
      where: { id: courseId },
      data: {
        title: input.title,
        description: input.description,
        categoryId,
        format: input.format,
        priceMinor: input.priceMinor,
        isFree: input.priceMinor === 0,
        certificateMode: input.certificateMode,
        certificateMinScorePct: input.certificateMinScorePct,
        thumbnailUrl: input.thumbnailUrl,
      },
    });
  }

  /// Upserts modules/lessons by their existing id instead of delete+recreate
  /// — a module/lesson that already exists keeps its database id, so
  /// LessonProgress/QuizAttempt/UnlockRequest rows tied to it (real learner
  /// data once a course is published and enrolled) survive an instructor's
  /// edit. Only modules/lessons genuinely removed from the payload get
  /// deleted (expected: a learner's progress on a lesson that no longer
  /// exists has nothing left to point at). Brand-new modules/lessons (no
  /// `id`, or an id that doesn't match anything in this course version) are
  /// created fresh, same as before. Gates are still delete+recreate per
  /// module/lesson, matching updateModule/updateLesson's existing behavior
  /// below — unlike lesson progress, no QA report has flagged gate-id churn
  /// as user-visible, so that's left as-is rather than widening this fix.
  async replaceCurriculum(courseVersionId: string, modules: StudioModule[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const existingModules = await tx.module.findMany({
        where: { courseVersionId },
        include: { lessons: true },
      });

      const incomingModuleIds = new Set(
        modules.map((m) => m.id).filter((id): id is string => Boolean(id)),
      );
      const moduleIdsToDelete = existingModules
        .filter((m) => !incomingModuleIds.has(m.id))
        .map((m) => m.id);
      if (moduleIdsToDelete.length > 0) {
        await tx.module.deleteMany({ where: { id: { in: moduleIdsToDelete } } });
      }

      await this.writeModules(tx, courseVersionId, modules, existingModules);
    });
  }

  /// Shared by create() (existingModules is always []) and replaceCurriculum()
  /// (existingModules is whatever the course version already has) — the
  /// per-module/lesson upsert logic is identical either way, only the
  /// "what already exists" input differs.
  private async writeModules(
    tx: Prisma.TransactionClient,
    courseVersionId: string,
    modules: StudioModule[],
    existingModules: ModuleWithLessons[],
  ): Promise<void> {
    const existingModuleById = new Map(existingModules.map((m) => [m.id, m]));

    for (const [moduleIndex, moduleInput] of modules.entries()) {
      const existingModule = moduleInput.id ? existingModuleById.get(moduleInput.id) : undefined;
      const moduleData = {
        title: moduleInput.title,
        summary: moduleInput.summary ?? null,
        position: moduleIndex,
      };

      let moduleId: string;
      if (existingModule) {
        moduleId = existingModule.id;
        await tx.module.update({ where: { id: moduleId }, data: moduleData });
      } else {
        moduleId = (await tx.module.create({ data: { courseVersionId, ...moduleData } })).id;
      }

      await tx.gate.deleteMany({ where: { moduleId } });
      if (moduleInput.gates.length > 0) {
        await tx.gate.createMany({
          data: moduleInput.gates.map((gate) =>
            buildGateCreateInput(gate, { targetType: "MODULE", moduleId }),
          ),
        });
      }

      await this.writeLessons(tx, moduleId, moduleInput.lessons, existingModule?.lessons ?? []);
    }
  }

  private async writeLessons(
    tx: Prisma.TransactionClient,
    moduleId: string,
    lessons: StudioModule["lessons"],
    existingLessons: Lesson[],
  ): Promise<void> {
    const existingById = new Map(existingLessons.map((l) => [l.id, l]));
    const incomingIds = new Set(lessons.map((l) => l.id).filter((id): id is string => Boolean(id)));
    const toDelete = existingLessons.filter((l) => !incomingIds.has(l.id)).map((l) => l.id);
    if (toDelete.length > 0) {
      await tx.lesson.deleteMany({ where: { id: { in: toDelete } } });
    }

    for (const [lessonIndex, lessonInput] of lessons.entries()) {
      const existingLesson = lessonInput.id ? existingById.get(lessonInput.id) : undefined;
      const lessonData = {
        title: lessonInput.title,
        type: lessonInput.type,
        durationMinutes: lessonInput.durationMinutes,
        position: lessonIndex,
        isPreview: lessonInput.isPreview,
        isRequired: lessonInput.isRequired,
        content: lessonInput.content,
      };

      let lessonId: string;
      if (existingLesson) {
        lessonId = existingLesson.id;
        await tx.lesson.update({ where: { id: lessonId }, data: lessonData });
      } else {
        lessonId = (await tx.lesson.create({ data: { moduleId, ...lessonData } })).id;
      }

      await tx.gate.deleteMany({ where: { lessonId } });
      if (lessonInput.gates.length > 0) {
        await tx.gate.createMany({
          data: lessonInput.gates.map((gate) =>
            buildGateCreateInput(gate, { targetType: "LESSON", lessonId }),
          ),
        });
      }

      const existingQuiz = existingLesson
        ? await tx.quiz.findUnique({ where: { lessonId } })
        : null;
      if (lessonInput.quiz) {
        const quiz = lessonInput.quiz;
        if (existingQuiz) {
          await tx.question.deleteMany({ where: { quizId: existingQuiz.id } });
        }
        const scalarData = {
          passMarkPct: quiz.passMarkPct,
          maxAttempts: quiz.maxAttempts ?? null,
          cooldownMinutes: quiz.cooldownMinutes,
          timeLimitMinutes: quiz.timeLimitMinutes ?? null,
          shuffleQuestions: quiz.shuffleQuestions,
          shuffleOptions: quiz.shuffleOptions,
          questionsPerAttempt: quiz.questionsPerAttempt ?? null,
          revealAnswers: quiz.revealAnswers,
        };
        const questionCreates = quiz.questions.map((question, questionIndex) => ({
          position: questionIndex,
          type: question.type,
          prompt: question.prompt,
          options: question.options,
          correct: question.correct,
          points: question.points,
          explanation: question.explanation ?? null,
        }));
        await tx.quiz.upsert({
          where: { lessonId },
          create: { lessonId, ...scalarData, questions: { create: questionCreates } },
          update: { ...scalarData, questions: { create: questionCreates } },
        });
      } else if (existingQuiz) {
        await tx.quiz.delete({ where: { lessonId } });
      }
    }
  }

  /// Per-item PATCH for the side sheet's "save without closing" flow —
  /// updates only this one lesson.
  async updateLesson(lessonId: string, lesson: StudioLessonPatch): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.lesson.update({
        where: { id: lessonId },
        data: {
          title: lesson.title,
          type: lesson.type,
          durationMinutes: lesson.durationMinutes,
          isPreview: lesson.isPreview,
          isRequired: lesson.isRequired,
          content: lesson.content,
        },
      });

      await tx.gate.deleteMany({ where: { lessonId } });
      if (lesson.gates.length > 0) {
        await tx.gate.createMany({
          data: lesson.gates.map((gate) => ({
            targetType: "LESSON" as const,
            lessonId,
            type: gate.type,
            position: gate.position,
          })),
        });
      }

      const existingQuiz = await tx.quiz.findUnique({ where: { lessonId } });
      if (lesson.quiz) {
        if (existingQuiz) {
          await tx.question.deleteMany({ where: { quizId: existingQuiz.id } });
        }
        await tx.quiz.upsert({
          where: { lessonId },
          create: {
            lessonId,
            passMarkPct: lesson.quiz.passMarkPct,
            maxAttempts: lesson.quiz.maxAttempts ?? null,
            cooldownMinutes: lesson.quiz.cooldownMinutes,
            timeLimitMinutes: lesson.quiz.timeLimitMinutes ?? null,
            shuffleQuestions: lesson.quiz.shuffleQuestions,
            shuffleOptions: lesson.quiz.shuffleOptions,
            questionsPerAttempt: lesson.quiz.questionsPerAttempt ?? null,
            revealAnswers: lesson.quiz.revealAnswers,
            questions: {
              create: lesson.quiz.questions.map((question, index) => ({
                position: index,
                type: question.type,
                prompt: question.prompt,
                options: question.options,
                correct: question.correct,
                points: question.points,
                explanation: question.explanation ?? null,
              })),
            },
          },
          update: {
            passMarkPct: lesson.quiz.passMarkPct,
            maxAttempts: lesson.quiz.maxAttempts ?? null,
            cooldownMinutes: lesson.quiz.cooldownMinutes,
            timeLimitMinutes: lesson.quiz.timeLimitMinutes ?? null,
            shuffleQuestions: lesson.quiz.shuffleQuestions,
            shuffleOptions: lesson.quiz.shuffleOptions,
            questionsPerAttempt: lesson.quiz.questionsPerAttempt ?? null,
            revealAnswers: lesson.quiz.revealAnswers,
            questions: {
              create: lesson.quiz.questions.map((question, index) => ({
                position: index,
                type: question.type,
                prompt: question.prompt,
                options: question.options,
                correct: question.correct,
                points: question.points,
                explanation: question.explanation ?? null,
              })),
            },
          },
        });
      } else if (existingQuiz) {
        await tx.quiz.delete({ where: { lessonId } });
      }
    });
  }

  async updateModule(moduleId: string, courseModule: StudioModulePatch): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.module.update({
        where: { id: moduleId },
        data: { title: courseModule.title, summary: courseModule.summary ?? null },
      });

      await tx.gate.deleteMany({ where: { moduleId } });
      if (courseModule.gates.length > 0) {
        await tx.gate.createMany({
          data: courseModule.gates.map((gate) => ({
            targetType: "MODULE" as const,
            moduleId,
            type: gate.type,
            position: gate.position,
          })),
        });
      }
    });
  }

  async publish(courseId: string, courseVersionId: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.courseVersion.update({
        where: { id: courseVersionId },
        data: { publishedAt: new Date() },
      }),
      this.prisma.course.update({
        where: { id: courseId },
        data: { status: "PUBLISHED", publishedVersionId: courseVersionId },
      }),
    ]);
  }

  async discard(courseId: string): Promise<void> {
    await this.prisma.course.delete({ where: { id: courseId } });
  }
}
