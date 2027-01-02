import type { WhatsAppBroadcast, WhatsAppBroadcastAudience } from "@centop/contracts";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, Textarea } from "@centop/ui";
import { Eye } from "lucide-react";
import { useState } from "react";

import { useAdminBroadcasts, useCreateBroadcast } from "../hooks/use-admin-broadcasts.js";

const AUDIENCE_LABEL: Record<WhatsAppBroadcastAudience, string> = {
  ALL: "Everyone opted in",
  INSTRUCTORS: "Instructors only",
  LEARNERS: "Learners only",
  CUSTOM_PHONE: "One phone number",
};

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max).trimEnd()}…` : value;
}

function BroadcastDetailsDialog({
  broadcast,
  onOpenChange,
}: {
  broadcast: WhatsAppBroadcast | undefined;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={Boolean(broadcast)} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Broadcast details</DialogTitle>
        </DialogHeader>
        {broadcast && (
          <>
            <p className="feature-note">{broadcast.body}</p>
            <dl className="admin-detail-meta">
              <div>
                <dt>Sent</dt>
                <dd>{new Date(broadcast.createdAt).toLocaleString()}</dd>
              </div>
              <div>
                <dt>To</dt>
                <dd>
                  {AUDIENCE_LABEL[broadcast.audience]}
                  {broadcast.customPhone ? ` (${broadcast.customPhone})` : ""}
                </dd>
              </div>
              <div>
                <dt>Recipients</dt>
                <dd>{broadcast.sentCount}</dd>
              </div>
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function BroadcastComposer() {
  const [body, setBody] = useState("");
  const [audience, setAudience] = useState<WhatsAppBroadcastAudience>("ALL");
  const [customPhone, setCustomPhone] = useState("");
  const createBroadcast = useCreateBroadcast();
  const { data: broadcasts } = useAdminBroadcasts();
  const [viewingId, setViewingId] = useState<string | null>(null);
  const viewing = broadcasts?.find((broadcast) => broadcast.id === viewingId);

  const canSend =
    body.trim().length > 0 && (audience !== "CUSTOM_PHONE" || customPhone.trim().length > 0);

  function reuse(previous: {
    body: string;
    audience: WhatsAppBroadcastAudience;
    customPhone: string | null;
  }) {
    setBody(previous.body);
    setAudience(previous.audience);
    setCustomPhone(previous.customPhone ?? "");
  }

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">New offer</span>
          <h2>Broadcast over WhatsApp.</h2>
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

      <div className="admin-field-row" style={{ marginTop: 14 }}>
        <label className="builder-field">
          Send to
          <select
            className="builder-select"
            value={audience}
            onChange={(event) => {
              setAudience(event.target.value as WhatsAppBroadcastAudience);
            }}
          >
            {Object.entries(AUDIENCE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {audience === "CUSTOM_PHONE" && (
          <label className="builder-field">
            Phone number
            <input
              type="tel"
              value={customPhone}
              onChange={(event) => {
                setCustomPhone(event.target.value);
              }}
              placeholder="e.g. 0737107001"
            />
          </label>
        )}
      </div>

      {createBroadcast.isError && (
        <div className="auth-card-error" role="alert">
          {createBroadcast.error.message}
        </div>
      )}

      <div style={{ marginTop: 14 }}>
        <Button
          disabled={!canSend || createBroadcast.isPending}
          onClick={() => {
            createBroadcast.mutate(
              {
                body: body.trim(),
                audience,
                customPhone: audience === "CUSTOM_PHONE" ? customPhone.trim() : undefined,
              },
              {
                onSuccess: () => {
                  setBody("");
                  setCustomPhone("");
                },
              },
            );
          }}
        >
          {createBroadcast.isPending ? "Sending…" : "Send broadcast"}
        </Button>
      </div>

      <div className="dashboard-section-title" style={{ marginTop: 28 }}>
        <div>
          <span className="eyebrow">History</span>
          <h3>{broadcasts?.length ?? 0} sent.</h3>
        </div>
      </div>

      {!broadcasts || broadcasts.length === 0 ? (
        <p className="feature-note">No broadcasts sent yet.</p>
      ) : (
        <div className="broadcast-history-list">
          {broadcasts.map((broadcast, index) => (
            <div className="broadcast-history-item" key={broadcast.id}>
              <span className="dashboard-goal-index">{index + 1}.</span>
              <div className="studio-draft-copy">
                <label>{truncate(broadcast.body, 80)}</label>
                <small>
                  {broadcast.sentCount} sent · {new Date(broadcast.createdAt).toLocaleDateString()}
                </small>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setViewingId(broadcast.id);
                }}
              >
                <Eye size={14} /> View
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  reuse(broadcast);
                }}
              >
                Reuse
              </Button>
            </div>
          ))}
        </div>
      )}

      <BroadcastDetailsDialog
        broadcast={viewing}
        onOpenChange={(open) => {
          if (!open) setViewingId(null);
        }}
      />
    </div>
  );
}
