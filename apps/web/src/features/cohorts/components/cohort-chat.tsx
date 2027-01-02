import { Button, InitialsAvatar } from "@centop/ui";
import { useState } from "react";

import { useCohortMessages, useSendCohortMessage } from "../hooks/use-cohorts.js";

export function CohortChat({
  cohortId,
  canPost,
  isExpired,
}: {
  cohortId: string;
  canPost: boolean;
  isExpired: boolean;
}) {
  const { data: messages } = useCohortMessages(cohortId);
  const send = useSendCohortMessage(cohortId);
  const [body, setBody] = useState("");

  function handleSend() {
    const value = body.trim();
    if (!value) return;
    send.mutate(
      { body: value },
      {
        onSuccess: () => {
          setBody("");
        },
      },
    );
  }

  return (
    <div className="admin-panel">
      <div className="dashboard-section-title">
        <div>
          <span className="eyebrow">Conversation</span>
          <h2>{messages?.length ?? 0} messages.</h2>
        </div>
      </div>

      {!messages || messages.length === 0 ? (
        <p className="feature-note">No messages yet — say hello.</p>
      ) : (
        <div className="broadcast-history-list">
          {messages.map((message) => (
            <div className="broadcast-history-item" key={message.id}>
              {message.authorAvatarUrl ? (
                <img
                  src={message.authorAvatarUrl}
                  alt={message.authorName}
                  className="image-upload-preview-circle"
                />
              ) : (
                <InitialsAvatar name={message.authorName} />
              )}
              <div className="studio-draft-copy">
                <label>{message.authorName}</label>
                <small>{message.body}</small>
                <span className="dashboard-goal-due">
                  {new Date(message.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {isExpired ? (
        <p className="feature-note">This cohort has expired — no new messages can be sent.</p>
      ) : canPost ? (
        <div className="admin-field-row" style={{ marginTop: 14 }}>
          <label className="builder-field" style={{ flex: 1 }}>
            Message
            <input
              value={body}
              onChange={(event) => {
                setBody(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSend();
              }}
              placeholder="Write a message…"
            />
          </label>
          <Button disabled={!body.trim() || send.isPending} onClick={handleSend}>
            {send.isPending ? "Sending…" : "Send"}
          </Button>
        </div>
      ) : (
        <p className="feature-note">Only cohort admins can post in this cohort.</p>
      )}
    </div>
  );
}
