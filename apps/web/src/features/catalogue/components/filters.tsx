import type { CourseListQuery, CourseListResponse } from "@centop/contracts";
import { Button } from "@centop/ui";
import { ArrowDownWideNarrow, SlidersHorizontal, X } from "lucide-react";

import { languageName } from "../../../lib/language-name.js";
import { hasActiveFilters } from "../search-schema.js";

const CATEGORY_NAME: Record<string, string> = {
  agriculture: "Agriculture",
  sustainability: "Sustainability",
  "business-skills": "Business skills",
};

const FORMAT_LABEL: Record<string, string> = {
  SELF_PACED: "Self-paced",
  LIVE: "Live",
  HYBRID: "Hybrid",
};

const LEVEL_LABEL: Record<string, string> = {
  INTRODUCTORY: "Introductory",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

const DURATION_LABEL: Record<string, string> = {
  under4h: "Under 4 hours",
  "4to6h": "4–6 hours",
  over6h: "Over 6 hours",
};

export function CatalogueFilters({
  search,
  facets,
  onChange,
  onClear,
}: {
  search: CourseListQuery;
  facets: CourseListResponse["facets"];
  onChange: (patch: Partial<CourseListQuery>) => void;
  onClear: () => void;
}) {
  return (
    <aside className="catalog-sidebar">
      <div className="filters-title">
        <span>
          <SlidersHorizontal size={17} /> Find your fit
        </span>
        {hasActiveFilters(search) && (
          <Button variant="ghost" size="sm" onClick={onClear}>
            Clear <X size={14} />
          </Button>
        )}
      </div>

      <label className="filter-label" htmlFor="category-filter">
        Learning path
      </label>
      <select
        id="category-filter"
        value={search.category ?? ""}
        onChange={(event) => {
          onChange({ category: event.target.value || undefined });
        }}
      >
        <option value="">All learning paths</option>
        {facets.category.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {CATEGORY_NAME[facet.value] ?? facet.value} ({facet.count})
          </option>
        ))}
      </select>

      <label className="filter-label" htmlFor="format-filter">
        How you&apos;d like to learn
      </label>
      <select
        id="format-filter"
        value={search.format ?? ""}
        onChange={(event) => {
          onChange({ format: (event.target.value || undefined) as CourseListQuery["format"] });
        }}
      >
        <option value="">Any format</option>
        {facets.format.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {FORMAT_LABEL[facet.value] ?? facet.value} ({facet.count})
          </option>
        ))}
      </select>

      <label className="filter-label" htmlFor="price-filter">
        Course fee
      </label>
      <select
        id="price-filter"
        value={search.price ?? ""}
        onChange={(event) => {
          onChange({ price: (event.target.value || undefined) as CourseListQuery["price"] });
        }}
      >
        <option value="">Any price</option>
        {facets.price.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {facet.value === "free" ? "Free" : "Paid"} ({facet.count})
          </option>
        ))}
      </select>

      <label className="filter-label" htmlFor="level-filter">
        Experience level
      </label>
      <select
        id="level-filter"
        value={search.level ?? ""}
        onChange={(event) => {
          onChange({ level: (event.target.value || undefined) as CourseListQuery["level"] });
        }}
      >
        <option value="">Any level</option>
        {facets.level.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {LEVEL_LABEL[facet.value] ?? facet.value} ({facet.count})
          </option>
        ))}
      </select>

      <label className="filter-label" htmlFor="language-filter">
        Language
      </label>
      <select
        id="language-filter"
        value={search.language ?? ""}
        onChange={(event) => {
          onChange({ language: event.target.value || undefined });
        }}
      >
        <option value="">Any language</option>
        {facets.language.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {languageName(facet.value)} ({facet.count})
          </option>
        ))}
      </select>

      <label className="filter-label" htmlFor="duration-filter">
        Learning time
      </label>
      <select
        id="duration-filter"
        value={search.duration ?? ""}
        onChange={(event) => {
          onChange({ duration: (event.target.value || undefined) as CourseListQuery["duration"] });
        }}
      >
        <option value="">Any duration</option>
        {facets.duration.map((facet) => (
          <option key={facet.value} value={facet.value}>
            {DURATION_LABEL[facet.value] ?? facet.value} ({facet.count})
          </option>
        ))}
      </select>

      <div className="filter-help">
        <span className="filter-help-icon">
          <ArrowDownWideNarrow size={15} />
        </span>
        <span>Find something that fits your day. Your learning pace is yours.</span>
      </div>
    </aside>
  );
}
