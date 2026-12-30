import type { InstructorAccountSummary } from "@centop/contracts";

function formatKsh(amount: number): string {
  return amount === 0 ? "KSh 0" : `KSh ${amount.toLocaleString("en-KE")}`;
}

export function InstructorAccountSummaryCard({ summary }: { summary: InstructorAccountSummary }) {
  const cards = [
    { label: "Courses", value: String(summary.courseCount) },
    {
      label: "Affiliation",
      value: summary.partnerName ?? summary.affiliationLabel,
    },
    { label: "Enrolments", value: String(summary.enrollmentCount) },
    { label: "Gross revenue", value: formatKsh(summary.grossKsh) },
    { label: "Your earnings", value: formatKsh(summary.netKsh) },
  ];

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Summary</span>
          <h2>Your teaching, at a glance.</h2>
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
      <p className="feature-note mt-3">
        Gross revenue and earnings are estimated (list price × enrolments) — no payment processor is
        connected yet.
      </p>
    </div>
  );
}
