import type { AdminLearnerDetail } from "@centop/contracts";
import { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { useId, useState } from "react";

import { useUpdateLearnerDetails, useUpdateLearnerStatus } from "../hooks/use-admin-learners.js";

function EditDetailsDialog({
  learner,
  open,
  onOpenChange,
}: {
  learner: AdminLearnerDetail;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState(learner.name);
  const [email, setEmail] = useState(learner.email ?? "");
  const [phone, setPhone] = useState(learner.phone ?? "");
  const updateDetails = useUpdateLearnerDetails();
  const nameId = useId();
  const emailId = useId();
  const phoneId = useId();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit details</DialogTitle>
        </DialogHeader>

        <label className="builder-field" htmlFor={nameId}>
          Name
          <input
            id={nameId}
            value={name}
            onChange={(event) => {
              setName(event.target.value);
            }}
          />
        </label>
        <label className="builder-field" htmlFor={emailId}>
          Email
          <input
            id={emailId}
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
            }}
          />
        </label>
        <label className="builder-field" htmlFor={phoneId}>
          Phone
          <input
            id={phoneId}
            type="tel"
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
            }}
          />
        </label>

        {updateDetails.isError && (
          <div className="auth-card-error" role="alert">
            {updateDetails.error.message}
          </div>
        )}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            Cancel
          </Button>
          <Button
            disabled={updateDetails.isPending || !name.trim()}
            onClick={() => {
              updateDetails.mutate(
                {
                  id: learner.id,
                  name: name.trim(),
                  email: email.trim() || undefined,
                  phone: phone.trim() === "" ? null : phone.trim(),
                },
                {
                  onSuccess: () => {
                    onOpenChange(false);
                  },
                },
              );
            }}
          >
            {updateDetails.isPending ? "Saving…" : "Save details"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function LearnerDetail({ learner }: { learner: AdminLearnerDetail }) {
  const updateStatus = useUpdateLearnerStatus();
  const [editingDetails, setEditingDetails] = useState(false);

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <h2>{learner.name}</h2>
          <p>
            {learner.email ?? "No email"}
            {learner.phone ? ` · ${learner.phone}` : ""}
            {learner.country ? ` · ${learner.country}` : ""}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => {
            setEditingDetails(true);
          }}
        >
          Edit details
        </Button>
        {learner.suspended ? (
          <Button
            variant="outline"
            disabled={updateStatus.isPending}
            onClick={() => {
              updateStatus.mutate({ id: learner.id, action: "reactivate" });
            }}
          >
            Reactivate
          </Button>
        ) : (
          <Button
            variant="destructive"
            disabled={updateStatus.isPending}
            onClick={() => {
              updateStatus.mutate({ id: learner.id, action: "suspend" });
            }}
          >
            Suspend
          </Button>
        )}
      </div>

      <EditDetailsDialog learner={learner} open={editingDetails} onOpenChange={setEditingDetails} />

      <div className="dashboard-section-title" style={{ marginTop: 28 }}>
        <div>
          <span className="eyebrow">Enrollments</span>
          <h3>{learner.enrollments.length}</h3>
        </div>
      </div>
      {learner.enrollments.length === 0 ? (
        <p className="feature-note">Not enrolled in any courses yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {learner.enrollments.map((enrollment) => (
            <div className="dashboard-goal" key={enrollment.courseId}>
              <div className="studio-draft-copy">
                <label>
                  <Link to="/courses/$slug" params={{ slug: enrollment.courseSlug }}>
                    {enrollment.courseTitle}
                  </Link>
                </label>
                <small>
                  Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()} ·{" "}
                  {enrollment.priceKsh === 0
                    ? "Free"
                    : `KSh ${enrollment.priceKsh.toLocaleString("en-KE")} (est.)`}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
