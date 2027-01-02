import type { AdminCoursePriceFilter, CourseStatus } from "@centop/contracts";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { CourseList } from "../../../features/admin/courses/components/course-list.js";
import {
  adminCoursesQueryOptions,
  useAdminCourses,
} from "../../../features/admin/courses/hooks/use-admin-courses.js";

export const Route = createFileRoute("/admin/courses/")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminCoursesQueryOptions());
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Courses · Admin · CENTOP ACADEMY" }] }),
  component: AdminCoursesPage,
});

const TABS: { value: CourseStatus | "ALL"; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "PUBLISHED", label: "Active" },
  { value: "ARCHIVED", label: "Archived" },
];

const PRICE_FILTERS: { value: AdminCoursePriceFilter | "all"; label: string }[] = [
  { value: "all", label: "All prices" },
  { value: "expensive", label: "Most expensive first" },
  { value: "free", label: "Free only" },
];

function AdminCoursesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<CourseStatus | "ALL">("ALL");
  const [priceFilter, setPriceFilter] = useState<AdminCoursePriceFilter | "all">("all");
  const { data: courses } = useAdminCourses({
    status: status === "ALL" ? undefined : status,
    priceFilter: priceFilter === "all" ? undefined : priceFilter,
  });

  const filtered = (courses ?? []).filter((course) =>
    course.title.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Courses.</h1>
          <p>Every course across every instructor.</p>
        </div>
      </div>

      <div className="admin-panel">
        <div className="approval-filter-tabs" role="tablist" aria-label="Filter by status">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              className={status === tab.value ? "is-active" : undefined}
              onClick={() => {
                setStatus(tab.value);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="admin-filter-row">
          <label className="builder-field admin-search-field">
            Search by title
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
              placeholder="Search courses…"
            />
          </label>
          <label className="builder-field admin-sort-field">
            Price
            <select
              className="builder-select"
              value={priceFilter}
              onChange={(event) => {
                setPriceFilter(event.target.value as AdminCoursePriceFilter | "all");
              }}
            >
              {PRICE_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <CourseList courses={filtered} />
      </div>
    </>
  );
}
