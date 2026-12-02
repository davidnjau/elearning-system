import type { CourseListQuery } from "@centop/contracts";
import { Input } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { useRef } from "react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { CatalogueFilters } from "../../features/catalogue/components/filters.js";
import { CatalogueResults } from "../../features/catalogue/components/results.js";
import {
  coursesQueryOptions,
  useCourseResults,
} from "../../features/catalogue/hooks/use-courses-search.js";
import { catalogueSearchSchema, hasActiveFilters } from "../../features/catalogue/search-schema.js";

export const Route = createFileRoute("/courses/")({
  validateSearch: catalogueSearchSchema,
  head: () => ({
    meta: [
      { title: "Explore courses · CENTOP ACADEMY" },
      {
        name: "description",
        content: "Browse courses in agriculture, sustainability, and business skills.",
      },
      { property: "og:title", content: "Explore courses · CENTOP ACADEMY" },
      {
        property: "og:description",
        content: "Find practical, people-powered courses for your next chapter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ context, deps }) =>
    context.queryClient.query({ ...coursesQueryOptions(deps.search), staleTime: "static" }),
  component: CatalogPage,
});

function CatalogPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const { data, loadMore, isLoadingMore } = useCourseResults(search);

  function patchSearch(patch: Partial<CourseListQuery>) {
    void navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  }

  function handleSearchInput(value: string) {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      patchSearch({ q: value || undefined });
    }, 300);
  }

  function clearFilters() {
    void navigate({ search: {}, replace: true });
    if (searchInputRef.current) searchInputRef.current.value = "";
  }

  return (
    <AppPageFrame>
      <section className="catalog-intro">
        <div className="wrap">
          <div className="catalog-intro-top">
            <div>
              <span className="eyebrow">A place to begin</span>
              <h1>
                Find your <em>next thing.</em>
              </h1>
              <p>Useful learning for the ideas you&apos;re ready to grow.</p>
            </div>
          </div>
          <div className="catalog-search-wrap">
            <Search size={19} />
            <Input
              ref={searchInputRef}
              defaultValue={search.q ?? ""}
              onChange={(event) => {
                handleSearchInput(event.target.value);
              }}
              placeholder="What would you like to learn?"
              aria-label="Search courses"
            />
            <span className="search-hint">Try &ldquo;farming&rdquo; or &ldquo;business&rdquo;</span>
          </div>
          <div className="catalog-feature-strip">
            <span className="catalog-feature-icon">
              <SlidersHorizontal size={16} />
            </span>
            <span>
              <strong>All paths, one place.</strong> Agriculture, sustainability, and business
              skills, in good company.
            </span>
          </div>
        </div>
      </section>
      <section className="catalog-content wrap">
        <CatalogueFilters
          search={search}
          facets={data.facets}
          onChange={patchSearch}
          onClear={clearFilters}
        />
        <CatalogueResults
          response={data}
          hasFilters={hasActiveFilters(search)}
          sort={search.sort}
          onSortChange={(sort) => {
            patchSearch({ sort });
          }}
          onClear={clearFilters}
          onLoadMore={() => {
            void loadMore();
          }}
          isLoadingMore={isLoadingMore}
        />
      </section>
    </AppPageFrame>
  );
}
