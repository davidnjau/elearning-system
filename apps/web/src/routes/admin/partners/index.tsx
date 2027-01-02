import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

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

const TABS: { value: boolean; label: string }[] = [
  { value: true, label: "Active" },
  { value: false, label: "Suspended" },
];

function AdminPartnersPage() {
  const [isActive, setIsActive] = useState(true);
  const { data: partners } = useAdminPartners({ isActive });

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Partner organisations.</h1>
          <p>Manage the organisations instructors can be affiliated with.</p>
        </div>
      </div>

      <div className="approval-filter-tabs" role="tablist" aria-label="Filter by status">
        {TABS.map((tab) => (
          <button
            key={String(tab.value)}
            type="button"
            role="tab"
            aria-selected={isActive === tab.value}
            className={isActive === tab.value ? "is-active" : undefined}
            onClick={() => {
              setIsActive(tab.value);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <PartnersCrud partners={partners ?? []} />
    </>
  );
}
