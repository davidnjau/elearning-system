import { createFileRoute, notFound } from "@tanstack/react-router";

import { AppPageFrame } from "../../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../../features/admin/admin-gate.js";
import { LearnerDetail } from "../../../features/admin/learners/components/learner-detail.js";
import {
  adminLearnerQueryOptions,
  useAdminLearner,
} from "../../../features/admin/learners/hooks/use-admin-learners.js";

export const Route = createFileRoute("/admin/learners/$id")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: async ({ context, params }) => {
    if (!context.user?.roles.includes("ADMIN")) return undefined;
    const detail = await context.queryClient.query(adminLearnerQueryOptions(params.id));
    // notFound() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!detail) throw notFound();
    return detail;
  },
  head: () => ({ meta: [{ title: "Learner · Admin · CENTOP ACADEMY" }] }),
  component: AdminLearnerDetailPage,
});

function AdminLearnerDetailPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;
  return <AdminLearnerDetailContent />;
}

function AdminLearnerDetailContent() {
  const { id } = Route.useParams();
  const { data: learner } = useAdminLearner(id);

  if (!learner) return null;

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>Learner details.</h1>
          </div>
        </div>
        <LearnerDetail learner={learner} />
      </section>
    </AppPageFrame>
  );
}
