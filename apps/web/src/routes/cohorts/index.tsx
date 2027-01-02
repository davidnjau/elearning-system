import { Button } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { CohortList } from "../../features/cohorts/components/cohort-list.js";
import { CreateCohortDialog } from "../../features/cohorts/components/create-cohort-dialog.js";
import { cohortsQueryOptions, useCohorts } from "../../features/cohorts/hooks/use-cohorts.js";

type CohortFilter = "all" | "manage" | "added";

const FILTERS: { value: CohortFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "manage", label: "You manage" },
  { value: "added", label: "Added to" },
];

export const Route = createFileRoute("/cohorts/")({
  loader: ({ context }) => context.queryClient.query(cohortsQueryOptions),
  head: () => ({ meta: [{ title: "Cohorts · CENTOP ACADEMY" }] }),
  component: CohortsPage,
});

function CohortsPage() {
  const { user } = Route.useRouteContext();
  const { data: cohorts } = useCohorts();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<CohortFilter>("all");
  const [creating, setCreating] = useState(false);
  const canCreate =
    user?.roles.includes("ADMIN") === true || user?.roles.includes("INSTRUCTOR") === true;

  const filtered = (cohorts ?? [])
    .filter((cohort) => cohort.name.toLowerCase().includes(search.trim().toLowerCase()))
    .filter((cohort) => {
      if (filter === "manage") return cohort.isOwner;
      if (filter === "added") return !cohort.isOwner && cohort.myRole !== null;
      return true;
    });

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Cohorts</span>
          <h1>Your cohorts.</h1>
          <p>Cohorts you manage, and cohorts you've been added to.</p>
        </div>
        {canCreate && (
          <Button
            onClick={() => {
              setCreating(true);
            }}
          >
            <Plus size={15} /> New cohort
          </Button>
        )}
      </div>

      <div className="cohort-toolbar">
        <input
          className="cohort-search-field"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
          }}
          placeholder="Search cohorts"
        />
        <div className="cohort-filter-pills" role="tablist" aria-label="Filter cohorts">
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={filter === option.value}
              className={filter === option.value ? "is-active" : undefined}
              onClick={() => {
                setFilter(option.value);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <CohortList
        cohorts={filtered}
        canCreate={canCreate}
        onCreateClick={() => {
          setCreating(true);
        }}
      />

      {canCreate && <CreateCohortDialog open={creating} onOpenChange={setCreating} />}
    </>
  );
}
