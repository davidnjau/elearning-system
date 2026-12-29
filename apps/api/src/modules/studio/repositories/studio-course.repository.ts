import type {
  CertificateMode,
  StudioLessonPatch,
  StudioModule,
  StudioModulePatch,
} from "@centop/contracts";
import type { Prisma } from "@centop/db";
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

function buildLessonCreateInput(
  lesson: StudioModule["lessons"][number],
  lessonIndex: number,
): Prisma.LessonCreateWithoutModuleInput {
  return {
    title: lesson.title,
    type: lesson.type,
    durationMinutes: lesson.durationMinutes,
    position: lessonIndex,
    isPreview: lesson.isPreview,
    isRequired: lesson.isRequired,
    content: lesson.content,
    quiz: lesson.quiz
      ? {
          create: {
            passMarkPct: lesson.quiz.passMarkPct,
            maxAttempts: lesson.quiz.maxAttempts ?? null,
            cooldownMinutes: lesson.quiz.cooldownMinutes,
            timeLimitMinutes: lesson.quiz.timeLimitMinutes ?? null,
            shuffleQuestions: lesson.quiz.shuffleQuestions,
            shuffleOptions: lesson.quiz.shuffleOptions,
            questionsPerAttempt: lesson.quiz.questionsPerAttempt ?? null,
            revealAnswers: lesson.quiz.revealAnswers,
            questions: {
              create: lesson.quiz.questions.map((question, questionIndex) => ({
                position: questionIndex,
                type: question.type,
                prompt: question.prompt,
                options: question.options,
                correct: question.correct,
                points: question.points,
                explanation: question.explanation ?? null,
              })),
            },
          },
        }
      : undefined,
  };
}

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
        await this.writeModulesAndGates(tx, versionId, modules);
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

  /// Delete + recreate the draft's modules/lessons/quizzes/gates — safe
  /// because nothing is published yet, so there's no immutable snapshot to
  /// preserve. Every lesson/quiz gets a brand-new id on every save; gates
  /// no longer reference a quiz id at all (see evaluate-gates.domain.ts —
  /// QUIZ_PASS targets are resolved by position at evaluation time).
  async replaceCurriculum(courseVersionId: string, modules: StudioModule[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.module.deleteMany({ where: { courseVersionId } });
      await this.writeModulesAndGates(tx, courseVersionId, modules);
    });
  }

  private async writeModulesAndGates(
    tx: Prisma.TransactionClient,
    courseVersionId: string,
    modules: StudioModule[],
  ): Promise<void> {
    const createdModules: { input: StudioModule; created: ModuleWithLessons }[] = [];
    for (const [moduleIndex, courseModule] of modules.entries()) {
      const created = await tx.module.create({
        data: {
          courseVersionId,
          title: courseModule.title,
          summary: courseModule.summary ?? null,
          position: moduleIndex,
          lessons: {
            create: courseModule.lessons.map((lesson, lessonIndex) =>
              buildLessonCreateInput(lesson, lessonIndex),
            ),
          },
        },
        include: { lessons: true },
      });
      createdModules.push({ input: courseModule, created });
    }

    const gateRows: Prisma.GateCreateManyInput[] = [];
    for (const { input, created } of createdModules) {
      gateRows.push(
        ...input.gates.map((gate) =>
          buildGateCreateInput(gate, { targetType: "MODULE", moduleId: created.id }),
        ),
      );
      input.lessons.forEach((lessonInput, lessonIndex) => {
        const createdLesson = created.lessons[lessonIndex];
        if (!createdLesson) return;
        gateRows.push(
          ...lessonInput.gates.map((gate) =>
            buildGateCreateInput(gate, { targetType: "LESSON", lessonId: createdLesson.id }),
          ),
        );
      });
    }
    if (gateRows.length > 0) {
      await tx.gate.createMany({ data: gateRows });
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
