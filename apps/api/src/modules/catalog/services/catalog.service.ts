import type {
  CourseCurriculum,
  CourseDetail,
  CourseListQuery,
  CourseListResponse,
  CourseSummary,
} from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import {
  computeDurationMinutes,
  computeLessonCount,
  computeModuleCount,
} from "../domain/curriculum.domain.js";
import { CategoryRepository } from "../repositories/category.repository.js";
import type { CourseWithDetail, FacetDimension } from "../repositories/course.repository.js";
import { CourseRepository } from "../repositories/course.repository.js";

@Injectable()
export class CatalogService {
  constructor(
    private readonly courseRepository: CourseRepository,
    private readonly categoryRepository: CategoryRepository,
  ) {}

  async list(query: CourseListQuery): Promise<CourseListResponse> {
    const { items, nextCursorId } = await this.courseRepository.listPublished(query);
    const enrollmentCounts = await this.courseRepository.countEnrollmentsByCourseIds(
      items.map((course) => course.id),
    );

    return {
      items: items.map((course) => this.toSummary(course, enrollmentCounts.get(course.id) ?? 0)),
      nextCursor: nextCursorId,
      facets: await this.buildFacets(query),
    };
  }

  async getBySlug(slug: string): Promise<CourseDetail> {
    const course = await this.courseRepository.findPublishedBySlug(slug);
    if (!course) {
      throw new NotFoundException(`Course "${slug}" not found`);
    }
    const enrollmentCounts = await this.courseRepository.countEnrollmentsByCourseIds([course.id]);
    return this.toDetail(course, enrollmentCounts.get(course.id) ?? 0);
  }

  async getCurriculum(slug: string): Promise<CourseCurriculum> {
    const course = await this.courseRepository.findPublishedBySlug(slug);
    if (!course) {
      throw new NotFoundException(`Course "${slug}" not found`);
    }

    const modules = course.publishedVersion?.modules ?? [];
    return {
      modules: modules.map((courseModule) => ({
        title: courseModule.title,
        summary: courseModule.summary,
        position: courseModule.position,
        lessons: courseModule.lessons.map((lesson) => ({
          title: lesson.title,
          type: lesson.type,
          durationMinutes: lesson.durationMinutes,
          isPreview: lesson.isPreview,
          isRequired: lesson.isRequired,
          position: lesson.position,
        })),
      })),
      totalDurationMinutes: computeDurationMinutes(modules),
      totalLessonCount: computeLessonCount(modules),
    };
  }

  async featured(limit: number): Promise<CourseSummary[]> {
    const courses = await this.courseRepository.featured(limit);
    const enrollmentCounts = await this.courseRepository.countEnrollmentsByCourseIds(
      courses.map((course) => course.id),
    );
    return courses.map((course) => this.toSummary(course, enrollmentCounts.get(course.id) ?? 0));
  }

  async coursesByInstructor(instructorUserId: string): Promise<CourseSummary[]> {
    const courses = await this.courseRepository.findPublishedByInstructor(instructorUserId);
    const enrollmentCounts = await this.courseRepository.countEnrollmentsByCourseIds(
      courses.map((course) => course.id),
    );
    return courses.map((course) => this.toSummary(course, enrollmentCounts.get(course.id) ?? 0));
  }

  private toSummary(course: CourseWithDetail, enrollmentCount: number): CourseSummary {
    const modules = course.publishedVersion?.modules ?? [];

    return {
      slug: course.slug,
      title: course.title,
      subtitle: course.subtitle,
      category: { slug: course.category.slug, name: course.category.name },
      thumbnailUrl: course.thumbnailUrl,
      format: course.format,
      level: course.level,
      language: course.language,
      priceMinor: course.priceMinor,
      currency: course.currency,
      isFree: course.isFree,
      durationMinutes: computeDurationMinutes(modules),
      lessonCount: computeLessonCount(modules),
      moduleCount: computeModuleCount(modules),
      instructor: {
        name: course.instructor.name,
        slug: course.instructor.instructorProfile?.slug ?? "",
      },
      ratingAvg: course.ratingAvg,
      ratingCount: course.ratingCount,
      enrollmentCount,
      durationWeeks: course.durationWeeks,
      capstoneProject: course.capstoneProject,
    };
  }

  private toDetail(course: CourseWithDetail, enrollmentCount: number): CourseDetail {
    const modules = course.publishedVersion?.modules ?? [];

    return {
      ...this.toSummary(course, enrollmentCount),
      description: course.description,
      outcomes: course.outcomes,
      audience: course.audience,
      certificateMode: course.certificateMode,
      certificateMinScorePct: course.certificateMinScorePct,
      moduleCount: computeModuleCount(modules),
    };
  }

  private async buildFacets(query: CourseListQuery): Promise<CourseListResponse["facets"]> {
    const categories = await this.categoryRepository.findAll();

    const [categoryCounts, formatCounts, levelCounts, languageCounts, priceCounts, durationCounts] =
      await Promise.all([
        this.countDimension(query, "category", categories),
        this.countDimension(query, "format", categories),
        this.countDimension(query, "level", categories),
        this.countDimension(query, "language", categories),
        this.countDimension(query, "price", categories),
        this.countDimension(query, "duration", categories),
      ]);

    return {
      category: categoryCounts,
      format: formatCounts,
      level: levelCounts,
      language: languageCounts,
      price: priceCounts,
      duration: durationCounts,
    };
  }

  private async countDimension(
    query: CourseListQuery,
    dimension: FacetDimension,
    categories: { slug: string; name: string }[],
  ): Promise<{ value: string; count: number }[]> {
    const values = this.candidateValues(dimension, categories);
    const counts = await Promise.all(
      values.map((value) => this.courseRepository.countByFacetValue(query, dimension, value)),
    );
    return values.map((value, index) => ({ value, count: counts[index] ?? 0 }));
  }

  private candidateValues(
    dimension: FacetDimension,
    categories: { slug: string; name: string }[],
  ): string[] {
    switch (dimension) {
      case "category":
        return categories.map((category) => category.slug);
      case "format":
        return ["SELF_PACED", "LIVE", "HYBRID"];
      case "level":
        return ["INTRODUCTORY", "INTERMEDIATE", "ADVANCED"];
      case "language":
        return ["en", "sw", "fr"];
      case "price":
        return ["free", "paid"];
      case "duration":
        return ["under4h", "4to6h", "over6h"];
    }
  }
}
