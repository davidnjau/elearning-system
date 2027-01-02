import { createFileRoute, Link, redirect } from "@tanstack/react-router";

import { CohortChat } from "../../features/cohorts/components/cohort-chat.js";
import { CohortMembersPanel } from "../../features/cohorts/components/cohort-members-panel.js";
import { CohortSettingsPanel } from "../../features/cohorts/components/cohort-settings-panel.js";
import { cohortQueryOptions, useCohort } from "../../features/cohorts/hooks/use-cohorts.js";

export const Route = createFileRoute("/cohorts/$id")({
  beforeLoad: ({ context, location }) => {
    // notFound()/redirect() return plain options objects by design, not Errors — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  loader: ({ context, params }) => context.queryClient.query(cohortQueryOptions(params.id)),
  head: () => ({ meta: [{ title: "Cohort · CENTOP ACADEMY" }] }),
  component: CohortDetailPage,
});

function CohortDetailPage() {
  const { id } = Route.useParams();
  const { user } = Route.useRouteContext();
  const { data: cohort } = useCohort(id);

  if (!cohort) return null;

  const isPlatformAdmin = Boolean(user?.roles.includes("ADMIN"));
  const canEditSettings = cohort.isOwner || isPlatformAdmin;
  const canManageMembers = canEditSettings || cohort.myRole === "ADMIN";
  const canPost = cohort.postingPolicy === "EVERYONE" || canManageMembers;

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Cohort</span>
          <h1>{cohort.name}.</h1>
          {cohort.description && <p>{cohort.description}</p>}
        </div>
      </div>

      {canEditSettings && <CohortSettingsPanel cohort={cohort} />}
      <CohortMembersPanel cohortId={id} canManage={canManageMembers} />
      <CohortChat cohortId={id} canPost={canPost} isExpired={cohort.isExpired} />

      <p className="feature-note">
        <Link to="/cohorts">Back to all cohorts</Link>
      </p>
    </>
  );
}
