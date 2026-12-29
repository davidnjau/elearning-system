import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AppPageFrame } from "../../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../../features/admin/admin-gate.js";
import { LearnerList } from "../../../features/admin/learners/components/learner-list.js";
import {
  adminLearnersQueryOptions,
  useAdminLearners,
} from "../../../features/admin/learners/hooks/use-admin-learners.js";

export const Route = createFileRoute("/admin/learners/")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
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
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;
  return <AdminLearnersContent />;
}

function AdminLearnersContent() {
  const [search, setSearch] = useState("");
  const { data: learners } = useAdminLearners();

  const filtered = (learners ?? []).filter((learner) =>
    learner.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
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
      </section>
    </AppPageFrame>
  );
}
