import type { Partner } from "@centop/contracts";
import { Button, InitialsAvatar } from "@centop/ui";
import { useState } from "react";

import {
  useAdminInstructors,
  useUpdateInstructorAffiliation,
} from "../../instructors/hooks/use-admin-instructors.js";

export function PartnerInstructorRoster({ partner }: { partner: Partner }) {
  const { data: roster } = useAdminInstructors({ partnerId: partner.id });
  const { data: allInstructors } = useAdminInstructors();
  const updateAffiliation = useUpdateInstructorAffiliation();
  const [selectedId, setSelectedId] = useState("");

  const rosterIds = new Set((roster ?? []).map((instructor) => instructor.userId));
  const available = (allInstructors ?? []).filter(
    (instructor) => !rosterIds.has(instructor.userId),
  );

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Instructors</span>
          <h2>
            {roster?.length ?? 0} under {partner.name}.
          </h2>
        </div>
      </div>

      <div className="admin-field-row">
        <label className="builder-field" style={{ flex: 1 }}>
          Add an instructor
          <select
            className="builder-select"
            value={selectedId}
            onChange={(event) => {
              setSelectedId(event.target.value);
            }}
          >
            <option value="">Select an instructor…</option>
            {available.map((instructor) => (
              <option key={instructor.userId} value={instructor.userId}>
                {instructor.name}
              </option>
            ))}
          </select>
        </label>
        <Button
          disabled={!selectedId || updateAffiliation.isPending}
          onClick={() => {
            updateAffiliation.mutate(
              { id: selectedId, affiliationType: "PARTNER", partnerId: partner.id },
              {
                onSuccess: () => {
                  setSelectedId("");
                },
              },
            );
          }}
        >
          Add
        </Button>
      </div>

      {!roster || roster.length === 0 ? (
        <p className="feature-note">No instructors under this partner yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {roster.map((instructor) => (
            <div className="dashboard-goal admin-instructor-row" key={instructor.userId}>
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
                  {instructor.courseCount} course{instructor.courseCount === 1 ? "" : "s"}
                </small>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={updateAffiliation.isPending}
                onClick={() => {
                  updateAffiliation.mutate({
                    id: instructor.userId,
                    affiliationType: "INDIVIDUAL",
                    partnerId: undefined,
                  });
                }}
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
