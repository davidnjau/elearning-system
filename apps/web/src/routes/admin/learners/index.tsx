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

function AdminLearnersPage() {
  const [search, setSearch] = useState("");
  const { data: learners } = useAdminLearners();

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
        <LearnerList learners={filtered} />
      </div>
    </>
  );
}
