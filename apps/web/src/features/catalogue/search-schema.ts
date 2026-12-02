import { CourseListQuerySchema, type CourseListQuery } from "@centop/contracts";

export const catalogueSearchSchema = CourseListQuerySchema.omit({ cursor: true, limit: true });

export function hasActiveFilters(search: CourseListQuery): boolean {
  return Boolean(
    search.q ??
    search.category ??
    search.format ??
    search.price ??
    search.level ??
    search.language ??
    search.duration,
  );
}
