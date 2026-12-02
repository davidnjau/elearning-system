import type { OutlineLessonSchema } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { LockKeyhole } from "lucide-react";
import type { z } from "zod";

import { useRequestGateUnlock } from "../hooks/use-gate-requests.js";

type OutlineLesson = z.infer<typeof OutlineLessonSchema>;

export function LessonLocked({
  lesson,
  enrolled,
  courseSlug,
}: {
  lesson: OutlineLesson;
  enrolled: boolean;
  courseSlug: string;
}) {
  const requestUnlock = useRequestGateUnlock(courseSlug);

  return (
    <div className="lesson-locked" role="status">
      <span className="lesson-locked-icon">
        <LockKeyhole size={28} />
      </span>
      <span className="eyebrow">Locked lesson · {lesson.durationMinutes} min</span>
      <h2>{lesson.title}</h2>

      {!enrolled ? (
        <>
          <p>Enroll in this course to unlock every lesson.</p>
          <Button asChild>
            <Link to="/courses/$slug" params={{ slug: courseSlug }}>
              View course
            </Link>
          </Button>
        </>
      ) : lesson.reasons.length === 0 ? (
        <p>This lesson isn't unlocked yet.</p>
      ) : (
        <ul className="lesson-lock-reasons">
          {lesson.reasons.map((reason, index) => {
            const gateId = reason.gateId;
            const canRequest =
              (reason.code === "APPROVAL_NEEDED" || reason.code === "APPROVAL_REJECTED") && gateId;
            return (
              <li key={index}>
                {reason.message}
                {reason.decisionNote && (
                  <div className="lesson-lock-note">
                    <strong>Note from your instructor</strong>
                    <p>{reason.decisionNote}</p>
                  </div>
                )}
                {canRequest && gateId && (
                  <Button
                    size="sm"
                    disabled={requestUnlock.isPending}
                    onClick={() => {
                      requestUnlock.mutate({ gateId });
                    }}
                  >
                    {requestUnlock.isPending
                      ? "Sending…"
                      : reason.code === "APPROVAL_REJECTED"
                        ? "Ask again"
                        : "Request approval"}
                  </Button>
                )}
                {reason.code === "APPROVAL_PENDING" && (
                  <Button size="sm" disabled>
                    Requested — waiting for your instructor
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
