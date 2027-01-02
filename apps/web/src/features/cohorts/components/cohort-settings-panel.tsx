import type { CohortPostingPolicy, CohortSummary } from "@centop/contracts";
import { Button, Textarea } from "@centop/ui";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { useDeleteCohort, useUpdateCohort } from "../hooks/use-cohorts.js";

export function CohortSettingsPanel({ cohort }: { cohort: CohortSummary }) {
  const navigate = useNavigate();
  const update = useUpdateCohort();
  const deleteCohort = useDeleteCohort();
  const [name, setName] = useState(cohort.name);
  const [description, setDescription] = useState(cohort.description ?? "");
  const [postingPolicy, setPostingPolicy] = useState<CohortPostingPolicy>(cohort.postingPolicy);
  const [expiresAt, setExpiresAt] = useState(cohort.expiresAt.slice(0, 16));

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Settings</span>
          <h2>Cohort settings.</h2>
        </div>
      </div>

      <label className="builder-field">
        Name
        <input
          value={name}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
      </label>

      <label className="builder-field">
        Description <span className="builder-optional">Optional</span>
        <Textarea
          rows={2}
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
          }}
        />
      </label>

      <div className="admin-field-row">
        <label className="builder-field">
          Who can post
          <select
            className="builder-select"
            value={postingPolicy}
            onChange={(event) => {
              setPostingPolicy(event.target.value as CohortPostingPolicy);
            }}
          >
            <option value="EVERYONE">Everyone in the cohort</option>
            <option value="ADMIN_ONLY">Cohort admins only</option>
          </select>
        </label>
        <label className="builder-field">
          Expires
          <input
            type="datetime-local"
            value={expiresAt}
            onChange={(event) => {
              setExpiresAt(event.target.value);
            }}
          />
        </label>
      </div>

      {update.isError && (
        <div className="auth-card-error" role="alert">
          {update.error.message}
        </div>
      )}

      <div className="studio-draft-actions" style={{ marginTop: 14 }}>
        <Button
          disabled={!name.trim() || update.isPending}
          onClick={() => {
            update.mutate({
              id: cohort.id,
              name: name.trim(),
              description: description.trim() || null,
              postingPolicy,
              expiresAt: new Date(expiresAt).toISOString(),
            });
          }}
        >
          {update.isPending ? "Saving…" : "Save changes"}
        </Button>
        <Button
          variant="ghost"
          className="text-destructive"
          disabled={deleteCohort.isPending}
          onClick={() => {
            deleteCohort.mutate(cohort.id, {
              onSuccess: () => {
                void navigate({ to: "/cohorts" });
              },
            });
          }}
        >
          Delete cohort
        </Button>
      </div>
    </div>
  );
}
