import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { AdminSidebar } from "../../features/admin/components/admin-sidebar.js";

export const Route = createFileRoute("/cohorts")({
  beforeLoad: ({ context, location }) => {
    // notFound()/redirect() return plain options objects by design, not Errors — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  component: CohortsLayout,
});

function CohortsLayout() {
  const { user } = Route.useRouteContext();

  // Admins reach cohorts from the admin sidebar (see admin-sidebar.tsx) and
  // should keep it visible, same as every other /admin/* page — instructors
  // and learners reach this same route from the account dropdown and get
  // the plain page frame instead, since they have no admin shell.
  if (user?.roles.includes("ADMIN")) {
    return (
      <AppPageFrame>
        <section className="learner-dashboard wrap admin-shell">
          <AdminSidebar />
          <div className="admin-shell-content">
            <Outlet />
          </div>
        </section>
      </AppPageFrame>
    );
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <Outlet />
      </section>
    </AppPageFrame>
  );
}
