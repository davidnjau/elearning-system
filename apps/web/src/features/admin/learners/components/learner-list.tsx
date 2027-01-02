import type { AdminLearnerSummary } from "@centop/contracts";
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

import { useUpdateLearnerStatus } from "../hooks/use-admin-learners.js";

function LearnerDetailsDialog({
  learner,
  onOpenChange,
}: {
  learner: AdminLearnerSummary | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(learner)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{learner?.name}</DialogTitle>
        </DialogHeader>
        {learner && (
          <dl className="admin-detail-meta">
            <div>
              <dt>Email</dt>
              <dd>{learner.email ?? "Not set"}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{learner.phone ?? "Not set"}</dd>
            </div>
            <div>
              <dt>Country</dt>
              <dd>{learner.country ?? "Not set"}</dd>
            </div>
            <div>
              <dt>Courses</dt>
              <dd>{learner.enrollmentCount}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{learner.suspended ? "Suspended" : "Active"}</dd>
            </div>
            <div>
              <dt>Joined</dt>
              <dd>{new Date(learner.createdAt).toLocaleDateString()}</dd>
            </div>
          </dl>
        )}
        <DialogFooter>
          {learner && (
            <Button variant="outline" asChild>
              <Link to="/admin/learners/$id" params={{ id: learner.id }}>
                Full profile & enrollments
              </Link>
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function LearnerRow({
  learner,
  index,
  onView,
}: {
  learner: AdminLearnerSummary;
  index: number;
  onView: () => void;
}) {
  const updateStatus = useUpdateLearnerStatus();

  return (
    <div className="dashboard-goal admin-instructor-row">
      <span className="dashboard-goal-index">{index + 1}.</span>
      <InitialsAvatar name={learner.name} />
      <div className="studio-draft-copy">
        <label>{learner.name}</label>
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
      <Button variant="outline" size="sm" onClick={onView}>
        <Eye size={14} /> View
      </Button>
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
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = learners.find((learner) => learner.id === viewingId);

  if (learners.length === 0) {
    return <p className="feature-note">No learners match these filters yet.</p>;
  }

  return (
    <div className="dashboard-goal-list">
      {learners.map((learner, index) => (
        <LearnerRow
          key={learner.id}
          learner={learner}
          index={index}
          onView={() => {
            setViewingId(learner.id);
          }}
        />
      ))}
      <LearnerDetailsDialog
        learner={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
    </div>
  );
}
