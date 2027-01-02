import type { AdminLearnerSort, AdminLearnerStatusFilter } from "@centop/contracts";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { LearnerList } from "../../../features/admin/learners/components/learner-list.js";
import {
  adminLearnersQueryOptions,
  useAdminLearners,
} from "../../../features/admin/learners/hooks/use-admin-learners.js";

export const Route = createFileRoute("/admin/learners/")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminLearnersQueryOptions());
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Learners · Admin · CENTOP ACADEMY" }] }),
  component: AdminLearnersPage,
});

const TABS: { value: AdminLearnerStatusFilter; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

const SORTS: { value: AdminLearnerSort; label: string }[] = [
  { value: "newest", label: "Newest learners" },
  { value: "oldest", label: "Oldest learners" },
  { value: "most_courses", label: "Most courses" },
];

function AdminLearnersPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<AdminLearnerStatusFilter>("active");
  const [sort, setSort] = useState<AdminLearnerSort>("newest");
  const { data: learners } = useAdminLearners({ status, sort });

  const filtered = (learners ?? []).filter((learner) =>
    learner.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Learners.</h1>
          <p>Every learner account on CENTOP Academy.</p>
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
            Search by name
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
              }}
              placeholder="Search learners…"
            />
          </label>
          <label className="builder-field admin-sort-field">
            Sort by
            <select
              className="builder-select"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as AdminLearnerSort);
              }}
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <LearnerList learners={filtered} />
      </div>
    </>
  );
}
