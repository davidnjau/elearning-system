import { createFileRoute, Link, redirect } from "@tanstack/react-router";

import { CohortList } from "../../features/cohorts/components/cohort-list.js";
import { CreateCohortDialog } from "../../features/cohorts/components/create-cohort-dialog.js";
import { cohortsQueryOptions, useCohorts } from "../../features/cohorts/hooks/use-cohorts.js";

export const Route = createFileRoute("/cohorts/")({
  beforeLoad: ({ context, location }) => {
    // notFound()/redirect() return plain options objects by design, not Errors — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  loader: ({ context }) => context.queryClient.query(cohortsQueryOptions),
  head: () => ({ meta: [{ title: "Cohorts · CENTOP ACADEMY" }] }),
  component: CohortsPage,
});

function CohortsPage() {
  const { user } = Route.useRouteContext();
  const { data: cohorts } = useCohorts();
  const canCreate =
    user?.roles.includes("ADMIN") === true || user?.roles.includes("INSTRUCTOR") === true;

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Cohorts</span>
          <h1>Your cohorts.</h1>
          <p>Cohorts you manage, and cohorts you've been added to.</p>
        </div>
        {canCreate && <CreateCohortDialog />}
      </div>

      <div className="admin-panel">
        <CohortList cohorts={cohorts ?? []} />
      </div>

      <p className="feature-note">
        Looking for something else? <Link to="/dashboard">Back to your dashboard</Link>
      </p>
    </>
  );
}
