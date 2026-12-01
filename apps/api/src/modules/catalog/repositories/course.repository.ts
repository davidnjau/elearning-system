import type { CourseListQuery } from "@centop/contracts";
import type { Prisma } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

export const courseDetailInclude = {
  category: true,
  instructor: { include: { instructorProfile: true } },
  publishedVersion: {
    include: {
      modules: {
        orderBy: { position: "asc" },
        include: { lessons: { orderBy: { position: "asc" } } },
      },
    },
  },
} satisfies Prisma.CourseInclude;

export type CourseWithDetail = Prisma.CourseGetPayload<{ include: typeof courseDetailInclude }>;

const DURATION_BUCKETS = {
  under4h: { lt: 240 },
  "4to6h": { gte: 240, lte: 360 },
  over6h: { gt: 360 },
} satisfies Record<string, Prisma.IntFilter>;

export type FacetDimension = "category" | "format" | "level" | "language" | "price" | "duration";

@Injectable()
export class CourseRepository {
  constructor(private readonly prisma: PrismaService) {}

  findPublishedBySlug(slug: string): Promise<CourseWithDetail | null> {
    return this.prisma.course.findFirst({
      where: { slug, status: "PUBLISHED", deletedAt: null },
      include: courseDetailInclude,
    });
  }

  async listPublished(
    query: CourseListQuery,
  ): Promise<{ items: CourseWithDetail[]; hasMore: boolean; nextCursorId: string | null }> {
    const limit = query.limit ?? 12;
    const where = this.buildWhere(query);
    const orderBy = this.buildOrderBy(query.sort);

    const results = await this.prisma.course.findMany({
      where,
      orderBy,
      include: courseDetailInclude,
      take: limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
    });

    const hasMore = results.length > limit;
    const items = hasMore ? results.slice(0, limit) : results;
    const last = items.at(-1);

    return { items, hasMore, nextCursorId: hasMore && last ? last.id : null };
  }

  async countByFacetValue(
    query: CourseListQuery,
    dimension: FacetDimension,
    value: string,
  ): Promise<number> {
    const where = this.buildWhere(query, dimension);
    return this.prisma.course.count({ where: this.applyFacetValue(where, dimension, value) });
  }

  async featured(limit: number): Promise<CourseWithDetail[]> {
    return this.prisma.course.findMany({
      where: { status: "PUBLISHED", deletedAt: null, isFeatured: true },
      include: courseDetailInclude,
      orderBy: { createdAt: "asc" },
      take: limit,
    });
  }

  async findPublishedByInstructor(instructorUserId: string): Promise<CourseWithDetail[]> {
    return this.prisma.course.findMany({
      where: { status: "PUBLISHED", deletedAt: null, instructorUserId },
      include: courseDetailInclude,
      orderBy: { createdAt: "asc" },
    });
  }

  private applyFacetValue(
    where: Prisma.CourseWhereInput,
    dimension: FacetDimension,
    value: string,
  ): Prisma.CourseWhereInput {
    switch (dimension) {
      case "category":
        return { ...where, category: { slug: value } };
      case "format":
        return { ...where, format: value as Prisma.EnumCourseFormatFilter["equals"] };
      case "level":
        return { ...where, level: value as Prisma.EnumCourseLevelFilter["equals"] };
      case "language":
        return { ...where, language: value };
      case "price":
        return { ...where, isFree: value === "free" };
      case "duration":
        return {
          ...where,
          durationMinutesCache: DURATION_BUCKETS[value as keyof typeof DURATION_BUCKETS],
        };
    }
  }

  /// Builds the WHERE clause for every filter in `query` except `exclude` —
  /// used both for the main list query (exclude: none) and for computing
  /// "if you also picked this filter" facet counts per dimension.
  private buildWhere(query: CourseListQuery, exclude?: FacetDimension): Prisma.CourseWhereInput {
    const where: Prisma.CourseWhereInput = { status: "PUBLISHED", deletedAt: null };

    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: "insensitive" } },
        { subtitle: { contains: query.q, mode: "insensitive" } },
        { instructor: { name: { contains: query.q, mode: "insensitive" } } },
      ];
    }
    if (query.category && exclude !== "category") {
      where.category = { slug: query.category };
    }
    if (query.format && exclude !== "format") {
      where.format = query.format;
    }
    if (query.level && exclude !== "level") {
      where.level = query.level;
    }
    if (query.language && exclude !== "language") {
      where.language = query.language;
    }
    if (query.price && exclude !== "price") {
      where.isFree = query.price === "free";
    }
    if (query.duration && exclude !== "duration") {
      where.durationMinutesCache = DURATION_BUCKETS[query.duration];
    }

    return where;
  }

  private buildOrderBy(sort: CourseListQuery["sort"]): Prisma.CourseOrderByWithRelationInput[] {
    switch (sort) {
      case "newest":
        return [{ createdAt: "desc" }, { id: "asc" }];
      case "price_asc":
        return [{ priceMinor: "asc" }, { id: "asc" }];
      case "price_desc":
        return [{ priceMinor: "desc" }, { id: "asc" }];
      case "rating":
        return [{ ratingAvg: "desc" }, { id: "asc" }];
      case "popular":
      default:
        return [{ enrollmentCount: "desc" }, { id: "asc" }];
    }
  }
}
