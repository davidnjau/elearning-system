import type { CourseListQuery, CourseListResponse } from "@centop/contracts";
import { Button, CourseCard } from "@centop/ui";
import { Search, X } from "lucide-react";

const SORT_LABEL: Record<NonNullable<CourseListQuery["sort"]>, string> = {
  popular: "Most popular",
  newest: "Newest",
  price_asc: "Price low–high",
  price_desc: "Price high–low",
  rating: "Rating",
};

const pluralRules = new Intl.PluralRules("en-KE");

function matchPhrase(count: number): string {
  return pluralRules.select(count) === "one" ? "match is" : "matches are";
}

export function CatalogueResults({
  response,
  hasFilters,
  sort,
  onSortChange,
  onClear,
  onLoadMore,
  isLoadingMore,
}: {
  response: CourseListResponse;
  hasFilters: boolean;
  sort: CourseListQuery["sort"];
  onSortChange: (sort: CourseListQuery["sort"]) => void;
  onClear: () => void;
  onLoadMore: () => void;
  isLoadingMore: boolean;
}) {
  const count = response.items.length;

  return (
    <div className="catalog-results">
      <div className="catalog-results-head">
        <div>
          <span className="eyebrow">Course library</span>
          <h2>
            {!hasFilters ? "A little something for everyone." : `Your ${matchPhrase(count)} here.`}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="results-count">
            {count} {count === 1 ? "course" : "courses"} to explore
          </span>
          <label className="sr-only" htmlFor="sort-select">
            Sort courses
          </label>
          <select
            id="sort-select"
            className="rounded-md border border-input bg-background px-2 py-1.5 text-sm"
            value={sort ?? "popular"}
            onChange={(event) => {
              onSortChange(event.target.value as CourseListQuery["sort"]);
            }}
          >
            {Object.entries(SORT_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      {count ? (
        <>
          <div className="catalog-grid">
            {response.items.map((course) => (
              <CourseCard key={course.slug} course={course} />
            ))}
          </div>
          {response.nextCursor && (
            <div className="mt-8 flex justify-center">
              <Button variant="outline" onClick={onLoadMore} disabled={isLoadingMore}>
                {isLoadingMore ? "Loading…" : "Load more courses"}
              </Button>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-state-icon">
            <Search size={22} />
          </span>
          <h3>No exact matches this time.</h3>
          <p>Try another word or open up one of your filters.</p>
          <Button variant="outline" onClick={onClear}>
            Clear filters <X size={14} />
          </Button>
        </div>
      )}
    </div>
  );
}
