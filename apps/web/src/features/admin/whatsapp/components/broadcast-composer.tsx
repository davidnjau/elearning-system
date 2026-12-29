import { Button, Textarea } from "@centop/ui";
import { useState } from "react";

import { useAdminBroadcasts, useCreateBroadcast } from "../hooks/use-admin-broadcasts.js";

export function BroadcastComposer() {
  const [body, setBody] = useState("");
  const createBroadcast = useCreateBroadcast();
  const { data: broadcasts } = useAdminBroadcasts();

  const canSend = body.trim().length > 0;

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">New offer</span>
          <h2>Broadcast to opted-in learners.</h2>
        </div>
      </div>

      <label className="builder-field">
        Message
        <Textarea
          rows={4}
          value={body}
          onChange={(event) => {
            setBody(event.target.value);
          }}
          placeholder="e.g. New course just launched — Water-Wise Irrigation for Small Farms. Reply courses to take a look!"
        />
      </label>

      {createBroadcast.isError && (
        <div className="auth-card-error" role="alert">
          {createBroadcast.error.message}
        </div>
      )}

      <Button
        disabled={!canSend || createBroadcast.isPending}
        onClick={() => {
          createBroadcast.mutate(
            { body: body.trim() },
            {
              onSuccess: () => {
                setBody("");
              },
            },
          );
        }}
      >
        {createBroadcast.isPending ? "Sending…" : "Send broadcast"}
      </Button>

      <div className="dashboard-section-title" style={{ marginTop: 28 }}>
        <div>
          <span className="eyebrow">History</span>
          <h3>{broadcasts?.length ?? 0} sent.</h3>
        </div>
      </div>

      {!broadcasts || broadcasts.length === 0 ? (
        <p className="feature-note">No broadcasts sent yet.</p>
      ) : (
        <div className="dashboard-goal-list">
          {broadcasts.map((broadcast) => (
            <div className="dashboard-goal" key={broadcast.id}>
              <div className="studio-draft-copy">
                <label>{broadcast.body}</label>
                <small>
                  Sent to {broadcast.sentCount} learner{broadcast.sentCount === 1 ? "" : "s"} ·{" "}
                  {new Date(broadcast.createdAt).toLocaleString()}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
