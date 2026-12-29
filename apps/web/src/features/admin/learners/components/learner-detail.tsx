import type { AdminLearnerDetail } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";

import { useUpdateLearnerStatus } from "../hooks/use-admin-learners.js";

export function LearnerDetail({ learner }: { learner: AdminLearnerDetail }) {
  const updateStatus = useUpdateLearnerStatus();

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
                <small>Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}</small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
