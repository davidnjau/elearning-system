import { createFileRoute, notFound } from "@tanstack/react-router";

import { AppPageFrame } from "../../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../../features/admin/admin-gate.js";
import { InstructorDetail } from "../../../features/admin/instructors/components/instructor-detail.js";
import {
  adminInstructorQueryOptions,
  useAdminInstructor,
} from "../../../features/admin/instructors/hooks/use-admin-instructors.js";
import {
  partnersQueryOptions,
  useAdminPartners,
} from "../../../features/admin/partners/hooks/use-admin-partners.js";

export const Route = createFileRoute("/admin/instructors/$id")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: async ({ context, params }) => {
    if (!context.user?.roles.includes("ADMIN")) return undefined;
    const [detail] = await Promise.all([
      context.queryClient.query(adminInstructorQueryOptions(params.id)),
      context.queryClient.query(partnersQueryOptions({ isActive: true })),
    ]);
    // notFound() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!detail) throw notFound();
    return detail;
  },
  head: () => ({ meta: [{ title: "Instructor · Admin · CENTOP ACADEMY" }] }),
  component: AdminInstructorDetailPage,
});

function AdminInstructorDetailPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;
  return <AdminInstructorDetailContent />;
}

function AdminInstructorDetailContent() {
  const { id } = Route.useParams();
  const { data: instructor } = useAdminInstructor(id);
  const { data: partners } = useAdminPartners({ isActive: true });

  if (!instructor) return null;

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>Instructor details.</h1>
          </div>
        </div>
        <InstructorDetail instructor={instructor} partners={partners ?? []} />
      </section>
    </AppPageFrame>
  );
}
