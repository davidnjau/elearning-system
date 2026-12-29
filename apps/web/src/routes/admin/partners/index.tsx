import { createFileRoute } from "@tanstack/react-router";

import { PartnersCrud } from "../../../features/admin/partners/components/partners-crud.js";
import {
  partnersQueryOptions,
  useAdminPartners,
} from "../../../features/admin/partners/hooks/use-admin-partners.js";

export const Route = createFileRoute("/admin/partners/")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(partnersQueryOptions());
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Partners · Admin · CENTOP ACADEMY" }] }),
  component: AdminPartnersPage,
});

function AdminPartnersPage() {
  const { data: partners } = useAdminPartners();

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Partner organisations.</h1>
          <p>Manage the organisations instructors can be affiliated with.</p>
        </div>
      </div>
      <PartnersCrud partners={partners ?? []} />
    </>
  );
}
