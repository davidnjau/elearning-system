import type { AdminInstructorSummary } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  InitialsAvatar,
} from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { Eye, MoreHorizontal } from "lucide-react";
import { useState } from "react";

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

function InstructorDetailsDialog({
  instructor,
  onOpenChange,
}: {
  instructor: AdminInstructorSummary | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(instructor)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{instructor?.name}</DialogTitle>
        </DialogHeader>
        {instructor && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Affiliation</dt>
              <dd>{AFFILIATION_LABEL[instructor.affiliationType] ?? instructor.affiliationType}</dd>
            </div>
            {instructor.partnerName && (
              <div>
                <dt>Partner</dt>
                <dd>{instructor.partnerName}</dd>
              </div>
            )}
            <div>
              <dt>Commission</dt>
              <dd>{commissionLabel(instructor)}</dd>
            </div>
            <div>
              <dt>Payout frequency</dt>
              <dd>{FREQUENCY_LABEL[instructor.frequency]}</dd>
            </div>
            <div>
              <dt>Courses</dt>
              <dd>{instructor.courseCount}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{instructor.status.toLowerCase().replace("_", " ")}</dd>
            </div>
          </dl>
        )}
        <DialogFooter>
          {instructor && (
            <Button variant="outline" asChild>
              <Link to="/admin/instructors/$id" params={{ id: instructor.userId }}>
                Full profile & agreements
              </Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function InstructorRow({
  instructor,
  index,
  onView,
}: {
  instructor: AdminInstructorSummary;
  index: number;
  onView: () => void;
}) {
  const updateStatus = useUpdateInstructorStatus();

  return (
    <div className="dashboard-goal admin-instructor-row">
      <span className="dashboard-goal-index">{index + 1}.</span>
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
        <label>{instructor.name}</label>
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
      <Button variant="outline" size="sm" onClick={onView}>
        <Eye size={14} /> View
      </Button>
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
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = instructors.find((instructor) => instructor.userId === viewingId);

  if (instructors.length === 0) {
    return <p className="feature-note">No instructors match these filters yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {instructors.map((instructor, index) => (
        <InstructorRow
          key={instructor.userId}
          instructor={instructor}
          index={index}
          onView={() => {
            setViewingId(instructor.userId);
          }}
        />
      ))}
      <InstructorDetailsDialog
        instructor={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
    </div>
  );
}
