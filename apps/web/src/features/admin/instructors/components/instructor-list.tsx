import type { AdminInstructorSummary } from "@centop/contracts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  InitialsAvatar,
} from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { MoreHorizontal } from "lucide-react";

import { useUpdateInstructorStatus } from "../hooks/use-admin-instructors.js";

const FREQUENCY_LABEL: Record<string, string> = {
  DAILY: "Daily",
  WEEKLY: "Weekly",
  MONTHLY: "Monthly",
};

const AFFILIATION_LABEL: Record<string, string> = {
  INDIVIDUAL: "Individual",
  PARTNER: "Partner",
  CENTAFRIQUE: "Centafrique",
};

export function commissionLabel(instructor: {
  affiliationType: string;
  commissionBps: number;
}): string {
  if (instructor.affiliationType === "CENTAFRIQUE") return "In-house (no revenue-share payout)";
  return `${(instructor.commissionBps / 100).toFixed(1).replace(/\.0$/, "")}%`;
}

function InstructorRow({ instructor }: { instructor: AdminInstructorSummary }) {
  const updateStatus = useUpdateInstructorStatus();

  return (
    <div className="dashboard-goal admin-instructor-row">
      {instructor.avatarUrl ? (
        <img
          src={instructor.avatarUrl}
          alt={instructor.name}
          className="image-upload-preview-circle"
        />
      ) : (
        <InitialsAvatar name={instructor.name} />
      )}
      <div className="studio-draft-copy">
        <label>
          <Link to="/admin/instructors/$id" params={{ id: instructor.userId }}>
            {instructor.name}
          </Link>
        </label>
        <small>
          {AFFILIATION_LABEL[instructor.affiliationType] ?? instructor.affiliationType}
          {instructor.partnerName ? ` · ${instructor.partnerName}` : ""} ·{" "}
          {commissionLabel(instructor)} · {FREQUENCY_LABEL[instructor.frequency]}
        </small>
        <span className="dashboard-goal-due">
          {instructor.courseCount} course{instructor.courseCount === 1 ? "" : "s"}
        </span>
      </div>
      <span className={`approval-status admin-status-${instructor.status.toLowerCase()}`}>
        {instructor.status.toLowerCase().replace("_", " ")}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="admin-row-menu-trigger"
            aria-label={`More actions for ${instructor.name}`}
          >
            <MoreHorizontal size={16} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to="/admin/instructors/$id" params={{ id: instructor.userId }}>
              View details
            </Link>
          </DropdownMenuItem>
          {instructor.status !== "ACTIVE" && (
            <DropdownMenuItem
              onSelect={() => {
                updateStatus.mutate({ id: instructor.userId, action: "reactivate" });
              }}
            >
              Reactivate
            </DropdownMenuItem>
          )}
          {instructor.status === "ACTIVE" && (
            <DropdownMenuItem
              onSelect={() => {
                updateStatus.mutate({ id: instructor.userId, action: "suspend" });
              }}
            >
              Suspend
            </DropdownMenuItem>
          )}
          {instructor.status !== "OFFBOARDED" && (
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onSelect={() => {
                updateStatus.mutate({ id: instructor.userId, action: "offboard" });
              }}
            >
              Offboard
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function InstructorList({ instructors }: { instructors: AdminInstructorSummary[] }) {
  if (instructors.length === 0) {
    return <p className="feature-note">No instructors match these filters yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {instructors.map((instructor) => (
        <InstructorRow key={instructor.userId} instructor={instructor} />
      ))}
    </div>
  );
}
