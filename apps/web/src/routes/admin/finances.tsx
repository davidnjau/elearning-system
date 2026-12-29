import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { AdminOnlyFallback, requireSignedIn } from "../../features/admin/admin-gate.js";
import {
  adminFinanceSummaryQueryOptions,
  useAdminFinanceSummary,
} from "../../features/admin/finances/hooks/use-admin-finances.js";

function formatMoney(minor: number): string {
  return `KSh ${(minor / 100).toLocaleString("en-KE")}`;
}

export const Route = createFileRoute("/admin/finances")({
  beforeLoad: ({ context, location }) => {
    requireSignedIn(context, location);
  },
  loader: ({ context }) => {
    if (context.user?.roles.includes("ADMIN")) {
      return context.queryClient.query(adminFinanceSummaryQueryOptions);
    }
    return undefined;
  },
  head: () => ({ meta: [{ title: "Finances · Admin · CENTOP ACADEMY" }] }),
  component: AdminFinancesPage,
});

function AdminFinancesPage() {
  const { user } = Route.useRouteContext();
  if (!user?.roles.includes("ADMIN")) return <AdminOnlyFallback />;
  return <AdminFinancesContent />;
}

function AdminFinancesContent() {
  const { data: summary } = useAdminFinanceSummary();

  return (
    <AppPageFrame>
      <section className="learner-dashboard wrap">
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>Finances.</h1>
            <p>
              Estimated from course list price × enrollments — no payment processor is connected
              yet, so this isn't reconciled transaction data.
            </p>
          </div>
        </div>

        {!summary ? (
          <p className="feature-note">Loading…</p>
        ) : (
          <>
            <div className="admin-field-row">
              <div className="admin-panel">
                <span className="eyebrow">Gross income (est.)</span>
                <h2>{formatMoney(summary.grossIncomeMinor)}</h2>
              </div>
              <div className="admin-panel">
                <span className="eyebrow">Net income (est.)</span>
                <h2>{formatMoney(summary.netIncomeMinor)}</h2>
                <p className="feature-note">After estimated instructor commission payouts.</p>
              </div>
            </div>

            <div className="admin-panel">
              <div className="dashboard-section-title">
                <div>
                  <span className="eyebrow">To disburse</span>
                  <h2>{summary.disbursements.length} instructor(s).</h2>
                </div>
              </div>
              {summary.disbursements.length === 0 ? (
                <p className="feature-note">Nothing owed yet.</p>
              ) : (
                <div className="dashboard-goal-list">
                  {summary.disbursements.map((item) => (
                    <div className="dashboard-goal" key={item.instructorUserId}>
                      <div className="studio-draft-copy">
                        <label>{item.instructorName}</label>
                      </div>
                      <strong>{formatMoney(item.amountMinor)}</strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-field-row">
              <div className="admin-panel">
                <span className="eyebrow">Best-performing course</span>
                {summary.topCourse ? (
                  <>
                    <h2>{summary.topCourse.title}</h2>
                    <p className="feature-note">
                      {formatMoney(summary.topCourse.revenueMinor)} across{" "}
                      {summary.topCourse.enrollmentCount} enrollment
                      {summary.topCourse.enrollmentCount === 1 ? "" : "s"}
                    </p>
                  </>
                ) : (
                  <p className="feature-note">No paid enrollments yet.</p>
                )}
              </div>
              <div className="admin-panel">
                <span className="eyebrow">Top learner</span>
                {summary.topLearner ? (
                  <>
                    <h2>{summary.topLearner.name}</h2>
                    <p className="feature-note">
                      {formatMoney(summary.topLearner.totalSpentMinor)} across{" "}
                      {summary.topLearner.enrollmentCount} course
                      {summary.topLearner.enrollmentCount === 1 ? "" : "s"}
                    </p>
                  </>
                ) : (
                  <p className="feature-note">No enrollments yet.</p>
                )}
              </div>
            </div>
          </>
        )}
      </section>
    </AppPageFrame>
  );
}
