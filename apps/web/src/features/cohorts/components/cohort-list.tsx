import type { CohortSummary } from "@centop/contracts";
import { Link } from "@tanstack/react-router";

function expiryLabel(cohort: CohortSummary): string {
  if (cohort.isExpired) return "Expired";
  const days = Math.ceil((new Date(cohort.expiresAt).getTime() - Date.now()) / 86_400_000);
  return days <= 1 ? "Expires today" : `Expires in ${String(days)} days`;
}

function CohortRow({ cohort }: { cohort: CohortSummary }) {
  return (
    <Link
      to="/cohorts/$id"
      params={{ id: cohort.id }}
      className="dashboard-goal admin-instructor-row"
    >
      <div className="studio-draft-copy">
        <label>{cohort.name}</label>
        <small>
          {cohort.isOwner ? "You own this" : `Owned by ${cohort.ownerName}`} · {cohort.memberCount}{" "}
          member{cohort.memberCount === 1 ? "" : "s"} ·{" "}
          {cohort.postingPolicy === "EVERYONE" ? "Everyone can post" : "Admins-only posting"}
        </small>
        <span className="dashboard-goal-due">{expiryLabel(cohort)}</span>
      </div>
      <span className={`approval-status admin-status-${cohort.isExpired ? "suspended" : "active"}`}>
        {cohort.isExpired ? "expired" : "active"}
      </span>
    </Link>
  );
}

export function CohortList({ cohorts }: { cohorts: CohortSummary[] }) {
  if (cohorts.length === 0) {
    return <p className="feature-note">No cohorts yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {cohorts.map((cohort) => (
        <CohortRow key={cohort.id} cohort={cohort} />
      ))}
    </div>
  );
}
