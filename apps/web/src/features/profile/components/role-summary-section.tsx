import type { AccountSummary, MeResponse, UserRoleType } from "@centop/contracts";
import { useState } from "react";

import { useInstructorAccountSummary } from "../hooks/use-instructor-account-summary.js";

import { AccountSummaryCard } from "./account-summary-card.js";
import { InstructorAccountSummaryCard } from "./instructor-account-summary-card.js";

/// A user can hold multiple roles at once (e.g. a learner later promoted to
/// instructor) — the role chips double as tabs so each summary (learner
/// progress vs. instructor earnings) is reachable without separate pages.
/// Admin has no summary of its own here, so its chip is just a label.
const SWITCHABLE_ROLES: UserRoleType[] = ["LEARNER", "INSTRUCTOR"];

export function RoleSummarySection({
  user,
  learnerSummary,
}: {
  user: MeResponse;
  learnerSummary: AccountSummary;
}) {
  const switchable = SWITCHABLE_ROLES.filter((role) => user.roles.includes(role));
  const [activeRole, setActiveRole] = useState<UserRoleType | null>(switchable[0] ?? null);

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Roles</span>
          <h2>Your account.</h2>
        </div>
      </div>
      <div className="approval-roles">
        {user.roles.map((role) =>
          switchable.includes(role) ? (
            <button
              key={role}
              type="button"
              className={[
                "approval-status",
                "approval-role-chip",
                activeRole === role && "approval-status-approved",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                setActiveRole(role);
              }}
            >
              {role.toLowerCase()}
            </button>
          ) : (
            <span className="approval-status" key={role}>
              {role.toLowerCase()}
            </span>
          ),
        )}
      </div>

      {activeRole === "LEARNER" && <AccountSummaryCard summary={learnerSummary} />}
      {activeRole === "INSTRUCTOR" && <InstructorSummaryPanel />}
    </div>
  );
}

function InstructorSummaryPanel() {
  const { data, isPending } = useInstructorAccountSummary(true);

  if (isPending) return <p className="feature-note mt-3">Loading your teaching summary…</p>;
  if (!data) return <p className="feature-note mt-3">Couldn't load your teaching summary.</p>;
  return <InstructorAccountSummaryCard summary={data} />;
}
