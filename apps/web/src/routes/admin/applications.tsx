import { createFileRoute } from "@tanstack/react-router";

import { AdminApplicationsTable } from "../../features/admin/applications/components/admin-applications-table.js";
import { adminApplicationsQueryOptions } from "../../features/admin/applications/hooks/use-admin-applications.js";
import {
  partnersQueryOptions,
  useAdminPartners,
} from "../../features/admin/partners/hooks/use-admin-partners.js";

export const Route = createFileRoute("/admin/applications")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return Promise.all([
        context.queryClient.query(adminApplicationsQueryOptions({ status: "PENDING" })),
        context.queryClient.query(partnersQueryOptions({ isActive: true })),
      ]);
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Partnering Applications · Admin · CENTOP ACADEMY" }] }),
  component: AdminApplicationsPage,
});

function AdminApplicationsPage() {
  const { data: partners } = useAdminPartners({ isActive: true });

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Partnering Applications.</h1>
          <p>Review "Partner with us" submissions from prospective instructors and partners.</p>
        </div>
      </div>
      <AdminApplicationsTable partners={partners ?? []} />
    </>
  );
}
