import type { AccountSummary } from "@centop/contracts";

function formatKsh(amount: number): string {
  return amount === 0 ? "KSh 0" : `KSh ${amount.toLocaleString("en-KE")}`;
}

export function AccountSummaryCard({ summary }: { summary: AccountSummary }) {
  const cards = [
    { label: "Courses started", value: String(summary.coursesStarted) },
    { label: "Courses completed", value: String(summary.coursesCompleted) },
    { label: "Paid courses", value: String(summary.paidCoursesCount) },
    { label: "Free courses", value: String(summary.freeCoursesCount) },
    { label: "Amount spent", value: formatKsh(summary.amountSpentKsh) },
  ];

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Summary</span>
          <h2>Your learning, at a glance.</h2>
        </div>
      </div>
      <div className="admin-stat-grid">
        {cards.map((card) => (
          <div className="admin-panel admin-stat-card" key={card.label}>
            <span className="eyebrow">{card.label}</span>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>
      {summary.paidCoursesCount > 0 && (
        <p className="feature-note mt-3">
          Amount spent is estimated (list price × paid enrolments) — no payment processor is
          connected yet.
        </p>
      )}
    </div>
  );
}
