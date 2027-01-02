import type { CohortSummary } from "@centop/contracts";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";

function expiryLabel(cohort: CohortSummary): string {
  if (cohort.isExpired) return "Expired";
  const days = Math.ceil((new Date(cohort.expiresAt).getTime() - Date.now()) / 86_400_000);
  return days <= 1 ? "Expires today" : `Expires in ${String(days)} days`;
}

function CohortCard({ cohort }: { cohort: CohortSummary }) {
  return (
    <div className="cohort-card">
      <div className="cohort-card-header">
        <strong>{cohort.name}</strong>
        <span
          className={`approval-status admin-status-${cohort.isExpired ? "suspended" : "active"}`}
        >
          {cohort.isExpired ? "Expired" : "Active"}
        </span>
      </div>
      {cohort.description && <p className="cohort-card-description">{cohort.description}</p>}
      <p className="cohort-card-meta">
        {cohort.memberCount} member{cohort.memberCount === 1 ? "" : "s"} ·{" "}
        {cohort.postingPolicy === "EVERYONE" ? "Everyone can post" : "Admins-only posting"} ·{" "}
        {cohort.isOwner ? "You own this" : `Owned by ${cohort.ownerName}`}
      </p>
      <div className="cohort-card-footer">
        <span>
          {expiryLabel(cohort)} ·{" "}
          {new Date(cohort.expiresAt).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
        <Link to="/cohorts/$id" params={{ id: cohort.id }}>
          Open →
        </Link>
      </div>
    </div>
  );
}

export function CohortList({
  cohorts,
  canCreate,
  onCreateClick,
}: {
  cohorts: CohortSummary[];
  canCreate: boolean;
  onCreateClick: () => void;
}) {
  if (cohorts.length === 0 && !canCreate) {
    return <p className="feature-note">No cohorts yet.</p>;
  }

  return (
    <div className="cohort-grid">
      {cohorts.map((cohort) => (
        <CohortCard key={cohort.id} cohort={cohort} />
      ))}
      {canCreate && (
        <button type="button" className="cohort-card-create" onClick={onCreateClick}>
          <span>
            <Plus size={16} /> Create another cohort
          </span>
          <small>Group learners and start a conversation</small>
        </button>
      )}
    </div>
  );
}
