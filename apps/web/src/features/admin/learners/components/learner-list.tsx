import type { AdminLearnerSummary } from "@centop/contracts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  InitialsAvatar,
} from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";

import { useUpdateLearnerStatus } from "../hooks/use-admin-learners.js";

function LearnerRow({ learner }: { learner: AdminLearnerSummary }) {
  const updateStatus = useUpdateLearnerStatus();

  return (
    <div className="dashboard-goal admin-instructor-row">
      <InitialsAvatar name={learner.name} />
      <div className="studio-draft-copy">
        <label>
          <Link to="/admin/learners/$id" params={{ id: learner.id }}>
            {learner.name}
          </Link>
        </label>
        <small>
          {learner.email ?? "No email"}
          {learner.phone ? ` · ${learner.phone}` : ""}
        </small>
        <span className="dashboard-goal-due">
          {learner.enrollmentCount} course{learner.enrollmentCount === 1 ? "" : "s"}
        </span>
      </div>
      <span
        className={`approval-status admin-status-${learner.suspended ? "suspended" : "active"}`}
      >
        {learner.suspended ? "suspended" : "active"}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="admin-row-menu-trigger"
            aria-label={`More actions for ${learner.name}`}
          >
            <MoreHorizontal size={16} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/admin/learners/$id" params={{ id: learner.id }}>
              View details
            </Link>
          </DropdownMenuItem>
          {learner.suspended ? (
            <DropdownMenuItem
              onSelect={() => {
                updateStatus.mutate({ id: learner.id, action: "reactivate" });
              }}
            >
              Reactivate
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => {
                updateStatus.mutate({ id: learner.id, action: "suspend" });
              }}
            >
              Suspend
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function LearnerList({ learners }: { learners: AdminLearnerSummary[] }) {
  if (learners.length === 0) {
    return <p className="feature-note">No learners match these filters yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {learners.map((learner) => (
        <LearnerRow key={learner.id} learner={learner} />
      ))}
    </div>
  );
}
