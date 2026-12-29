import { createFileRoute } from "@tanstack/react-router";

import { AdminDashboardOverview } from "../../features/admin/dashboard/components/dashboard-overview.js";
import {
  adminDashboardQueryOptions,
  useAdminDashboard,
} from "../../features/admin/dashboard/hooks/use-admin-dashboard.js";

export const Route = createFileRoute("/admin/")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminDashboardQueryOptions);
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Admin · CENTOP ACADEMY" }] }),
  component: AdminHubPage,
});

function AdminHubPage() {
  const { data: dashboard } = useAdminDashboard();

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>CENTOP Academy admin.</h1>
          <p>Oversight and management for everything running on the platform.</p>
        </div>
      </div>

      {!dashboard ? (
        <p className="feature-note">Loading dashboard…</p>
      ) : (
        <AdminDashboardOverview dashboard={dashboard} />
      )}
    </>
  );
}
