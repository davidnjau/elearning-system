import { createFileRoute } from "@tanstack/react-router";

import { AdminPaymentClaimsTable } from "../../features/admin/payments/components/admin-payment-claims-table.js";
import { adminPaymentClaimsQueryOptions } from "../../features/admin/payments/hooks/use-admin-payment-claims.js";

export const Route = createFileRoute("/admin/payments")({
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminPaymentClaimsQueryOptions({ status: "PENDING" }));
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Payments · Admin · CENTOP ACADEMY" }] }),
  component: AdminPaymentsPage,
});

function AdminPaymentsPage() {
  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Payments.</h1>
          <p>
            Manual M-Pesa paybill claims — no payment gateway is connected yet, so every paid
            enrollment is confirmed here before the course is granted.
          </p>
        </div>
      </div>

      <AdminPaymentClaimsTable />
    </>
  );
}
