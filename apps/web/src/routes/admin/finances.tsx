import { Button } from "@centop/ui";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import {
  adminFinanceSummaryQueryOptions,
  useAdminFinanceSummary,
} from "../../features/admin/finances/hooks/use-admin-finances.js";

const DISBURSEMENTS_PER_PAGE = 10;

function formatMoney(minor: number): string {
  return `KSh ${(minor / 100).toLocaleString("en-KE")}`;
}

export const Route = createFileRoute("/admin/finances")({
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
  const { data: summary } = useAdminFinanceSummary();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  const filteredDisbursements = (summary?.disbursements ?? []).filter((item) =>
    item.instructorName.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const pageCount = Math.max(1, Math.ceil(filteredDisbursements.length / DISBURSEMENTS_PER_PAGE));
  const currentPage = Math.min(page, pageCount - 1);
  const pagedDisbursements = filteredDisbursements.slice(
    currentPage * DISBURSEMENTS_PER_PAGE,
    currentPage * DISBURSEMENTS_PER_PAGE + DISBURSEMENTS_PER_PAGE,
  );

  return (
    <>
      <div className="dashboard-title-row">
        <div>
          <span className="eyebrow">Admin</span>
          <h1>Finances.</h1>
          <p>
            Estimated from course list price × enrollments — no payment processor is connected yet,
            so this isn't reconciled transaction data.
          </p>
        </div>
      </div>

      {!summary ? (
        <p className="feature-note">Loading…</p>
      ) : (
        <>
          <div className="admin-field-row admin-metric-row">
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

            <div className="admin-filter-row">
              <label className="builder-field admin-search-field">
                Search by instructor
                <input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(0);
                  }}
                  placeholder="Search instructors…"
                />
              </label>
            </div>

            {filteredDisbursements.length === 0 ? (
              <p className="feature-note">
                {search ? "No instructors match that search." : "Nothing owed yet."}
              </p>
            ) : (
              <>
                <div className="dashboard-goal-list">
                  {pagedDisbursements.map((item) => (
                    <div className="dashboard-goal" key={item.instructorUserId}>
                      <div className="studio-draft-copy">
                        <label>{item.instructorName}</label>
                      </div>
                      <strong>{formatMoney(item.amountMinor)}</strong>
                    </div>
                  ))}
                </div>
                {pageCount > 1 && (
                  <div className="admin-pagination">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 0}
                      onClick={() => {
                        setPage((previous) => previous - 1);
                      }}
                    >
                      Previous
                    </Button>
                    <span className="feature-note">
                      Page {currentPage + 1} of {pageCount}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage >= pageCount - 1}
                      onClick={() => {
                        setPage((previous) => previous + 1);
                      }}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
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
    </>
  );
}
