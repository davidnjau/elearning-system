import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../features/admin/admin-gate.js";
import { AdminSidebar } from "../../features/admin/components/admin-sidebar.js";

export const Route = createFileRoute("/admin")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  component: AdminLayout,
});

function AdminLayout() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;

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
