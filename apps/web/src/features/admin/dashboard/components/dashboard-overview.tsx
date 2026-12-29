import type { AdminDashboardResponse } from "@centop/contracts";

function formatKsh(amount: number): string {
  return amount === 0 ? "KSh 0" : `KSh ${amount.toLocaleString("en-KE")}`;
}

interface StatCard {
  label: string;
  value: string;
  note: string;
}

function buildStatCards(stats: AdminDashboardResponse["stats"]): StatCard[] {
  return [
    {
      label: "Learners",
      value: String(stats.learnerCount),
      note: `${String(stats.learnersEnrolledCount)} enrolled, ${String(stats.learnersNotEnrolledCount)} not yet`,
    },
    {
      label: "Partners",
      value: String(stats.activePartnerCount),
      note: "active organisations",
    },
    {
      label: "Instructors",
      value: String(stats.instructorCount),
      note: `${String(stats.partnerInstructorCount)} partner, ${String(stats.individualInstructorCount)} individual, ${String(stats.inHouseInstructorCount)} in-house`,
    },
    {
      label: "Courses",
      value: String(stats.courseCount),
      note: `${String(stats.freeCourseCount)} free, ${String(stats.paidCourseCount)} paid`,
    },
    {
      label: "Enrolments",
      value: String(stats.enrollmentCount),
      note: `${String(stats.paidEnrollmentCount)} paid, ${String(stats.freeEnrollmentCount)} free`,
    },
    {
      label: "Completion rate",
      value: `${String(stats.completionRatePct)}%`,
      note: `${String(stats.completedEnrollmentCount)} of ${String(stats.enrollmentCount)} enrolments`,
    },
    {
      label: "Estimated revenue",
      value: formatKsh(stats.estimatedRevenueKsh),
      note: "no payment processor",
    },
    {
      label: "Estimated payouts due",
      value: formatKsh(stats.estimatedPayoutsDueKsh),
      note: `${String(stats.payoutEligibleInstructorCount)} instructor${stats.payoutEligibleInstructorCount === 1 ? "" : "s"}`,
    },
    {
      label: "Weekly active learners",
      value: String(stats.weeklyActiveLearnerCount),
      note: "lesson activity in the last 7 days (approximate)",
    },
  ];
}

const DATA_HEALTH_CHECKS = [
  { label: "Progress preserved after course edit", status: "Fixed" },
  { label: "Video lessons require watching to complete", status: "Open" },
  { label: "Site served over HTTPS", status: "Open" },
] as const;

export function AdminDashboardOverview({ dashboard }: { dashboard: AdminDashboardResponse }) {
  const { stats, funnel, incomeWindows, partnerRows, instructorRows, courseRows } = dashboard;
  const funnelMax = Math.max(funnel.enrolled, 1);
  const funnelStages: { label: string; value: number }[] = [
    { label: "Enrolled", value: funnel.enrolled },
    { label: "Started", value: funnel.started },
    { label: "Halfway", value: funnel.halfway },
    { label: "Completed", value: funnel.completed },
    { label: "Certificate", value: funnel.certificate },
  ];

  return (
    <div className="admin-dashboard-overview">
      <p className="feature-note">
        Snapshot as of {new Date(dashboard.generatedAt).toLocaleString()} — revenue/payout figures
        are estimated (list price × enrolments), since no payment processor is connected yet.
      </p>

      <div className="admin-stat-grid">
        {buildStatCards(stats).map((card) => (
          <div className="admin-panel admin-stat-card" key={card.label}>
            <span className="eyebrow">{card.label}</span>
            <h2>{card.value}</h2>
            <p className="feature-note">{card.note}</p>
          </div>
        ))}
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">Overview</span>
            <h2>Enrolment funnel.</h2>
          </div>
        </div>
        <div className="admin-funnel">
          {funnelStages.map((stage) => (
            <div className="admin-funnel-row" key={stage.label}>
              <span className="admin-funnel-label">{stage.label}</span>
              <div className="admin-funnel-bar-track">
                <div
                  className="admin-funnel-bar-fill"
                  style={{ width: `${String(Math.round((stage.value / funnelMax) * 100))}%` }}
                />
              </div>
              <span className="admin-funnel-value">{stage.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">CENTOP</span>
            <h2>Gross and net income over time.</h2>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Period</th>
                <th>Gross (est.)</th>
                <th>Net (est.)</th>
              </tr>
            </thead>
            <tbody>
              {incomeWindows.map((window) => (
                <tr key={window.label}>
                  <td>{window.label}</td>
                  <td>{formatKsh(window.grossKsh)}</td>
                  <td>{formatKsh(window.netKsh)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">By partner</span>
            <h2>Partners and their instructors.</h2>
          </div>
        </div>
        {partnerRows.length === 0 ? (
          <p className="feature-note">No partner-affiliated instructors yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Instructor</th>
                  <th>Courses</th>
                  <th>Enrolments</th>
                  <th>Gross (est.)</th>
                  <th>Net (est.)</th>
                </tr>
              </thead>
              <tbody>
                {partnerRows.map((row) => (
                  <tr key={`${row.partnerId}-${row.instructorName}`}>
                    <td>{row.partnerName}</td>
                    <td>{row.instructorName}</td>
                    <td>{row.courseCount}</td>
                    <td>{row.enrollmentCount}</td>
                    <td>{formatKsh(row.estimatedRevenueKsh)}</td>
                    <td>{formatKsh(row.estimatedNetKsh)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">Everyone</span>
            <h2>All instructors.</h2>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Instructor</th>
                <th>Affiliation</th>
                <th>Commission</th>
                <th>Paid</th>
                <th>Courses</th>
                <th>Enrolments</th>
                <th>Earned (est.)</th>
                <th>To disburse (est.)</th>
                <th>Net to CENTOP (est.)</th>
              </tr>
            </thead>
            <tbody>
              {instructorRows.map((row) => (
                <tr key={row.userId}>
                  <td>{row.name}</td>
                  <td>{row.affiliationLabel}</td>
                  <td>
                    {row.commissionBps === null
                      ? "No payout"
                      : `${(row.commissionBps / 100).toFixed(1).replace(/\.0$/, "")}%`}
                  </td>
                  <td>
                    {row.frequency
                      ? row.frequency.charAt(0) + row.frequency.slice(1).toLowerCase()
                      : "—"}
                  </td>
                  <td>{row.courseCount}</td>
                  <td>{row.enrollmentCount}</td>
                  <td>{formatKsh(row.estimatedEarnedKsh)}</td>
                  <td>
                    {row.estimatedPayoutKsh === null ? "—" : formatKsh(row.estimatedPayoutKsh)}
                  </td>
                  <td>{formatKsh(row.estimatedNetKsh)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">Everything</span>
            <h2>All courses.</h2>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Course</th>
                <th>Instructor</th>
                <th>Enrolled</th>
                <th>Progress</th>
                <th>Est. revenue</th>
              </tr>
            </thead>
            <tbody>
              {courseRows.map((row) => (
                <tr key={row.courseId}>
                  <td>{row.title}</td>
                  <td>{row.instructorName}</td>
                  <td>{row.enrollmentCount}</td>
                  <td>{row.progressLabel}</td>
                  <td>{formatKsh(row.estimatedRevenueKsh)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-panel">
        <div className="dashboard-section-title">
          <div>
            <span className="eyebrow">Known issues</span>
            <h2>Data health.</h2>
          </div>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Check</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {DATA_HEALTH_CHECKS.map((check) => (
                <tr key={check.label}>
                  <td>{check.label}</td>
                  <td>
                    <span
                      className={`approval-status ${check.status === "Fixed" ? "admin-status-active" : "admin-status-suspended"}`}
                    >
                      {check.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
