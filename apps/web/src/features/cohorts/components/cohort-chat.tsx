import type { CohortMessage } from "@centop/contracts";
import { Button } from "@centop/ui";
import { CheckCheck } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";

import { useCohortConversation, useSendCohortMessage } from "../hooks/use-cohorts.js";

const SENDER_COLORS = [
  "#b5563c", // terracotta
  "#2f5fa8", // blue
  "#7a3f9d", // purple
  "#2f7a52", // green
  "#a8632f", // amber
  "#3f7a9d", // teal
];

function senderColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i += 1) hash = (hash * 31 + userId.charCodeAt(i)) | 0;
  return SENDER_COLORS[Math.abs(hash) % SENDER_COLORS.length] ?? "#b5563c";
}

function timeLabel(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

function dayKey(iso: string): string {
  return new Date(iso).toDateString();
}

function dayLabel(iso: string): string {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dayKey(iso) === today.toDateString()) return "Today";
  if (dayKey(iso) === yesterday.toDateString()) return "Yesterday";
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function SystemEvent({ message }: { message: CohortMessage }) {
  return (
    <div className="cohort-system-event">
      <span>{message.body}</span>
    </div>
  );
}

function MessageBubble({ message, isOwn }: { message: CohortMessage; isOwn: boolean }) {
  return (
    <div className={`cohort-message-row ${isOwn ? "is-own" : ""}`}>
      <div className="cohort-message-bubble">
        {!isOwn && (
          <strong style={{ color: senderColor(message.authorId) }}>{message.authorName}</strong>
        )}
        <p>{message.body}</p>
        <span className="cohort-message-time">
          {timeLabel(message.createdAt)}
          {isOwn && <CheckCheck size={13} />}
        </span>
      </div>
    </div>
  );
}

export function CohortChat({
  cohortId,
  canPost,
  isExpired,
  currentUserId,
}: {
  cohortId: string;
  canPost: boolean;
  isExpired: boolean;
  currentUserId: string | undefined;
}) {
  const { messages, hasMore, initialLoading, loadingOlder, loadOlder, appendSent } =
    useCohortConversation(cohortId);
  const send = useSendCohortMessage(cohortId);
  const [body, setBody] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef<number | null>(null);
  const prevMessageCountRef = useRef(0);

  // Keep the reading position stable across both directions: prepending
  // older history shouldn't visually jump the thread, and a background
  // poll appending new messages shouldn't yank a user reading history back
  // to the bottom — only auto-follow if they were already at the bottom.
  useLayoutEffect(() => {
    const container = scrollRef.current;
    if (!container) return;

    if (prevScrollHeightRef.current !== null) {
      container.scrollTop += container.scrollHeight - prevScrollHeightRef.current;
      prevScrollHeightRef.current = null;
      prevMessageCountRef.current = messages.length;
      return;
    }

    const grew = messages.length > prevMessageCountRef.current;
    const wasNearBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight < 120;
    if (!grew || wasNearBottom || prevMessageCountRef.current === 0) {
      container.scrollTop = container.scrollHeight;
    }
    prevMessageCountRef.current = messages.length;
  }, [messages]);

  function handleLoadOlder() {
    const container = scrollRef.current;
    prevScrollHeightRef.current = container?.scrollHeight ?? null;
    void loadOlder();
  }

  function handleSend() {
    const value = body.trim();
    if (!value) return;
    send.mutate(
      { body: value },
      {
        onSuccess: (created) => {
          appendSent(created);
          setBody("");
        },
      },
    );
  }

  const rows = useMemo(
    () =>
      messages.map((message, index) => {
        const previous = messages[index - 1];
        const showDivider = !previous || dayKey(previous.createdAt) !== dayKey(message.createdAt);
        return { message, showDivider };
      }),
    [messages],
  );

  return (
    <div className="admin-panel">
      <div ref={scrollRef} className="cohort-chat-thread">
        {initialLoading ? (
          <p className="feature-note">Loading conversation…</p>
        ) : messages.length === 0 ? (
          <p className="feature-note">No messages yet — say hello.</p>
        ) : (
          <>
            {hasMore && (
              <div className="cohort-load-older">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={loadingOlder}
                  onClick={handleLoadOlder}
                >
                  {loadingOlder ? "Loading…" : "Load earlier messages"}
                </Button>
              </div>
            )}
            {rows.map(({ message, showDivider }) => (
              <div key={message.id}>
                {showDivider && (
                  <div className="cohort-day-divider">
                    <span>{dayLabel(message.createdAt)}</span>
                  </div>
                )}
                {message.isSystem ? (
                  <SystemEvent message={message} />
                ) : (
                  <MessageBubble message={message} isOwn={message.authorId === currentUserId} />
                )}
              </div>
            ))}
          </>
        )}
      </div>

      {isExpired ? (
        <p className="feature-note">This cohort has expired — no new messages can be sent.</p>
      ) : canPost ? (
        <div className="cohort-composer">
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
