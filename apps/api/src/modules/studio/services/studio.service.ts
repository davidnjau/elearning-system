import type {
  StudioCourse,
  StudioCourseInput,
  StudioCreateCourseRequest,
  StudioLessonPatch,
  StudioModule,
  StudioModulePatch,
  StudioValidationIssue,
} from "@centop/contracts";
import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";

import { CategoryRepository } from "../../catalog/repositories/category.repository.js";
import {
  validateCurriculum as validateCurriculumIssues,
  type CurriculumValidationInput,
  type GateDraft,
} from "../domain/validate-curriculum.domain.js";
import type { StudioCourseRecord } from "../repositories/studio-course.repository.js";
import { StudioCourseRepository } from "../repositories/studio-course.repository.js";

function toGateDrafts(gates: StudioModule["gates"]): GateDraft[] {
  return gates.map((gate) => ({
    type: gate.type,
    quizId: gate.quizId ?? null,
    minScorePct: gate.minScorePct ?? null,
  }));
}

function toCurriculumValidationInput(
  certificateMinScorePct: number | null,
  modules: StudioModule[],
): CurriculumValidationInput {
  return {
    certificateMinScorePct,
    modules: modules.map((courseModule, moduleIndex) => ({
      id: courseModule.id ?? `module-${String(moduleIndex)}`,
      title: courseModule.title,
      gates: toGateDrafts(courseModule.gates),
      lessons: courseModule.lessons.map((lesson, lessonIndex) => ({
        id: lesson.id ?? `module-${String(moduleIndex)}-lesson-${String(lessonIndex)}`,
        title: lesson.title,
        type: lesson.type,
        gates: toGateDrafts(lesson.gates),
        quiz: lesson.quiz ? { questions: lesson.quiz.questions } : null,
      })),
    })),
  };
}

function assertValidCurriculum(
  certificateMinScorePct: number | null,
  modules: StudioModule[],
): void {
  const issues = validateCurriculumIssues(
    toCurriculumValidationInput(certificateMinScorePct, modules),
  );
  const [firstIssue] = issues;
  if (firstIssue) {
    throw new BadRequestException(firstIssue.message);
  }
}

@Injectable()
export class StudioService {
  constructor(
    private readonly studioCourseRepository: StudioCourseRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async list(instructorUserId: string): Promise<StudioCourse[]> {
    const courses = await this.studioCourseRepository.listForInstructor(instructorUserId);
    return courses.map((course) => this.toStudioCourse(course));
  }

  async getById(courseId: string, instructorUserId: string): Promise<StudioCourse> {
    const course = await this.findOwned(courseId, instructorUserId);
    return this.toStudioCourse(course);
  }

  async create(instructorUserId: string, input: StudioCreateCourseRequest): Promise<StudioCourse> {
    if (input.title.trim().length === 0) {
      throw new BadRequestException("Title is required");
    }
    assertValidCurriculum(input.certificateMinScorePct ?? null, input.modules);

    const categoryId = await this.resolveCategoryId(input.categorySlug);
    const course = await this.studioCourseRepository.create(
      instructorUserId,
      categoryId,
      {
        title: input.title,
        format: input.format,
        priceMinor: input.priceKsh * 100,
        certificateMode: input.certificateMode,
        certificateMinScorePct: input.certificateMinScorePct ?? null,
      },
      input.modules,
    );
    return this.toStudioCourse(course);
  }

  async updateCurriculum(
    courseId: string,
    instructorUserId: string,
    modules: StudioModule[],
  ): Promise<StudioCourse> {
    const course = await this.findOwned(courseId, instructorUserId);
    this.assertDraft(course);
    assertValidCurriculum(course.certificateMinScorePct, modules);

    const versionId = course.versions[0]?.id;
    if (!versionId) {
      throw new NotFoundException("Course has no draft version");
    }
    await this.studioCourseRepository.replaceCurriculum(versionId, modules);
    const updated = await this.findOwned(courseId, instructorUserId);
    return this.toStudioCourse(updated);
  }

  async updateSettings(
    courseId: string,
    instructorUserId: string,
    input: StudioCourseInput,
  ): Promise<StudioCourse> {
    const course = await this.findOwned(courseId, instructorUserId);
    this.assertDraft(course);
    if (input.title.trim().length === 0) {
      throw new BadRequestException("Title is required");
    }

    const categoryId = await this.resolveCategoryId(input.categorySlug);
    await this.studioCourseRepository.updateSettings(courseId, categoryId, {
      title: input.title,
      format: input.format,
      priceMinor: input.priceKsh * 100,
      certificateMode: input.certificateMode,
      certificateMinScorePct: input.certificateMinScorePct ?? null,
    });
    const updated = await this.findOwned(courseId, instructorUserId);
    return this.toStudioCourse(updated);
  }

  /// Non-throwing — returns every curriculum problem for the "Needs
  /// attention" UI to poll, instead of surfacing only the first one (which
  /// is all create/updateCurriculum/publish's thrown errors carry).
  async getValidationIssues(
    courseId: string,
    instructorUserId: string,
  ): Promise<StudioValidationIssue[]> {
    const course = await this.findOwned(courseId, instructorUserId);
    const modules = this.toStudioCourse(course).modules;
    return validateCurriculumIssues(
      toCurriculumValidationInput(course.certificateMinScorePct, modules),
    );
  }

  async updateLesson(
    courseId: string,
    lessonId: string,
    instructorUserId: string,
    lesson: StudioLessonPatch,
  ): Promise<StudioCourse> {
    const course = await this.findOwned(courseId, instructorUserId);
    this.assertDraft(course);
    this.assertLessonBelongsToCourse(course, lessonId);

    await this.studioCourseRepository.updateLesson(lessonId, lesson);
    const updated = await this.findOwned(courseId, instructorUserId);
    return this.toStudioCourse(updated);
  }

  async updateModule(
    courseId: string,
    moduleId: string,
    instructorUserId: string,
    courseModule: StudioModulePatch,
  ): Promise<StudioCourse> {
    const course = await this.findOwned(courseId, instructorUserId);
    this.assertDraft(course);
    this.assertModuleBelongsToCourse(course, moduleId);

    await this.studioCourseRepository.updateModule(moduleId, courseModule);
    const updated = await this.findOwned(courseId, instructorUserId);
    return this.toStudioCourse(updated);
  }

  async publish(courseId: string, instructorUserId: string): Promise<StudioCourse> {
    const course = await this.findOwned(courseId, instructorUserId);
    this.assertDraft(course);

    const modules = this.toStudioCourse(course).modules;
    assertValidCurriculum(course.certificateMinScorePct, modules);

    const versionId = course.versions[0]?.id;
    if (!versionId) {
      throw new NotFoundException("Course has no draft version");
    }
    await this.studioCourseRepository.publish(courseId, versionId);
    const updated = await this.findOwned(courseId, instructorUserId);
    return this.toStudioCourse(updated);
  }

  async discard(courseId: string, instructorUserId: string): Promise<void> {
    const course = await this.findOwned(courseId, instructorUserId);
    this.assertDraft(course);
    await this.studioCourseRepository.discard(courseId);
  }

  private async findOwned(courseId: string, instructorUserId: string): Promise<StudioCourseRecord> {
    const course = await this.studioCourseRepository.findByIdForInstructor(
      courseId,
      instructorUserId,
    );
    if (!course) {
      throw new NotFoundException(`Course "${courseId}" not found`);
    }
    return course;
  }

  private assertDraft(course: StudioCourseRecord): void {
    if (course.status !== "DRAFT") {
      throw new BadRequestException(
        "This course is already published — editing published courses isn't supported yet",
      );
    }
  }

  private assertLessonBelongsToCourse(course: StudioCourseRecord, lessonId: string): void {
    const modules = course.versions[0]?.modules ?? [];
    const found = modules.some((courseModule) =>
      courseModule.lessons.some((lesson) => lesson.id === lessonId),
    );
    if (!found) {
      throw new NotFoundException(`Lesson "${lessonId}" not found on this course`);
    }
  }

  private assertModuleBelongsToCourse(course: StudioCourseRecord, moduleId: string): void {
    const modules = course.versions[0]?.modules ?? [];
    if (!modules.some((courseModule) => courseModule.id === moduleId)) {
      throw new NotFoundException(`Module "${moduleId}" not found on this course`);
    }
  }

  private async resolveCategoryId(categorySlug: string): Promise<string> {
    const categories = await this.categoryRepository.findAll();
    const category = categories.find((item) => item.slug === categorySlug);
    if (!category) {
      throw new BadRequestException(`Unknown category "${categorySlug}"`);
    }
    return category.id;
  }

  private toStudioCourse(course: StudioCourseRecord): StudioCourse {
    const version = course.versions[0];
    const modules = version?.modules ?? [];
    const totalLessonCount = modules.reduce((sum, m) => sum + m.lessons.length, 0);
    const totalDurationMinutes = modules.reduce(
      (sum, m) =>
        sum + m.lessons.reduce((lessonSum, lesson) => lessonSum + lesson.durationMinutes, 0),
      0,
    );

    // Gate.quizId is stored as the real Quiz row id (a genuine DB FK), but
    // everywhere else in this contract — the save payload, validateCurriculum
    // — quizId means "the id of the lesson that hosts the quiz". Translate
    // back here so a GET response stays consistent with what was PUT/POSTed.
    const lessonIdByQuizId = new Map(
      modules.flatMap((courseModule) =>
        courseModule.lessons.flatMap((lesson) =>
          lesson.quiz ? [[lesson.quiz.id, lesson.id] as const] : [],
        ),
      ),
    );
    const toExternalQuizId = (quizId: string | null): string | null =>
      quizId ? (lessonIdByQuizId.get(quizId) ?? quizId) : null;

    return {
      id: course.id,
      title: course.title,
      category: { slug: course.category.slug, name: course.category.name },
      format: course.format,
      priceKsh: Math.round(course.priceMinor / 100),
      status: course.status,
      certificateMode: course.certificateMode,
      certificateMinScorePct: course.certificateMinScorePct,
      modules: modules.map((courseModule) => ({
        id: courseModule.id,
        title: courseModule.title,
        summary: courseModule.summary,
        position: courseModule.position,
        gates: courseModule.gates.map((gate) => ({
          id: gate.id,
          type: gate.type,
          quizId: toExternalQuizId(gate.quizId),
          minScorePct: gate.minScorePct,
          learnerNote: gate.learnerNote,
          position: gate.position,
        })),
        lessons: courseModule.lessons.map((lesson) => {
          const content = lesson.content as { body?: string };
          return {
            id: lesson.id,
            title: lesson.title,
            type: lesson.type as StudioModule["lessons"][number]["type"],
            durationMinutes: lesson.durationMinutes,
            position: lesson.position,
            isPreview: lesson.isPreview,
            isRequired: lesson.isRequired,
            content: content.body ?? "",
            quiz: lesson.quiz
              ? {
                  id: lesson.quiz.id,
                  passMarkPct: lesson.quiz.passMarkPct,
                  maxAttempts: lesson.quiz.maxAttempts,
                  cooldownMinutes: lesson.quiz.cooldownMinutes,
                  timeLimitMinutes: lesson.quiz.timeLimitMinutes,
                  shuffleQuestions: lesson.quiz.shuffleQuestions,
                  shuffleOptions: lesson.quiz.shuffleOptions,
                  questionsPerAttempt: lesson.quiz.questionsPerAttempt,
                  revealAnswers: lesson.quiz.revealAnswers,
                  questions: lesson.quiz.questions.map((question) => ({
                    id: question.id,
                    position: question.position,
                    type: question.type,
                    prompt: question.prompt,
                    options: question.options as { id: string; text: string }[],
                    correct: question.correct as string[],
                    points: question.points,
                    explanation: question.explanation,
                  })),
                }
              : null,
            gates: lesson.gates.map((gate) => ({
              id: gate.id,
              type: gate.type,
              quizId: toExternalQuizId(gate.quizId),
              minScorePct: gate.minScorePct,
              learnerNote: gate.learnerNote,
              position: gate.position,
            })),
          };
        }),
      })),
      totalLessonCount,
      totalDurationMinutes,
    };
  }
}
