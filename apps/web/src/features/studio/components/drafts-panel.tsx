import type { StudioCourse } from "@centop/contracts";
import { Button } from "@centop/ui";
import { BookOpen, CheckCircle2 } from "lucide-react";
import { useState } from "react";

const FORMAT_LABEL: Record<string, string> = {
  SELF_PACED: "Self-paced",
  LIVE: "Live",
  HYBRID: "Hybrid",
};

function formatPrice(priceKsh: number): string {
  return priceKsh === 0 ? "Free" : `KSh ${priceKsh.toLocaleString("en-KE")}`;
}

function pluralize(count: number, noun: string): string {
  return `${String(count)} ${noun}${count === 1 ? "" : "s"}`;
}

function DraftCard({
  draft,
  onEdit,
  onPublish,
  onDiscard,
  isPublishing,
  isDiscarding,
}: {
  draft: StudioCourse;
  onEdit: () => void;
  onPublish: () => void;
  onDiscard: () => void;
  isPublishing: boolean;
  isDiscarding: boolean;
}) {
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  return (
    <div className="dashboard-goal">
      <BookOpen size={18} />
      <div className="studio-draft-copy">
        <label>{draft.title}</label>
        <small>
          {draft.category.name} · {FORMAT_LABEL[draft.format] ?? draft.format} ·{" "}
          {formatPrice(draft.priceKsh)}
        </small>
        <span className="dashboard-goal-due">
          {pluralize(draft.modules.length, "module")} ·{" "}
          {pluralize(draft.totalLessonCount, "lesson")}
        </span>
      </div>
      <div className="studio-draft-actions">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Edit
        </Button>
        {confirmingDiscard ? (
          <>
            <Button variant="destructive" size="sm" disabled={isDiscarding} onClick={onDiscard}>
              {isDiscarding ? "Discarding…" : "Confirm discard"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setConfirmingDiscard(false);
              }}
            >
              Cancel
            </Button>
          </>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setConfirmingDiscard(true);
            }}
          >
            Discard
          </Button>
        )}
        <Button size="sm" disabled={isPublishing} onClick={onPublish}>
          {isPublishing ? "Publishing…" : "Publish"}
        </Button>
      </div>
    </div>
  );
}

function PublishedCard({ course, onEdit }: { course: StudioCourse; onEdit: () => void }) {
  return (
    <div className="dashboard-goal">
      <CheckCircle2 size={18} />
      <div className="studio-draft-copy">
        <label>{course.title}</label>
        <small>
          {course.category.name} · {FORMAT_LABEL[course.format] ?? course.format} ·{" "}
          {formatPrice(course.priceKsh)}
        </small>
        <span className="dashboard-goal-due">
          {pluralize(course.modules.length, "module")} ·{" "}
          {pluralize(course.totalLessonCount, "lesson")} · Published
        </span>
      </div>
      <div className="studio-draft-actions">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          Edit
        </Button>
      </div>
    </div>
  );
}

export function DraftsPanel({
  courses,
  onEdit,
  onPublish,
  onDiscard,
  publishingId,
  discardingId,
}: {
  courses: StudioCourse[];
  onEdit: (id: string) => void;
  onPublish: (id: string) => void;
  onDiscard: (id: string) => void;
  publishingId: string | null;
  discardingId: string | null;
}) {
  const drafts = courses.filter((course) => course.status === "DRAFT");
  const published = courses.filter((course) => course.status === "PUBLISHED");

  return (
    <aside className="dashboard-goals studio-sidebar">
      <span className="eyebrow">Your courses</span>
      <h2>
        {drafts.length} draft{drafts.length === 1 ? "" : "s"}.
      </h2>
      {drafts.length === 0 ? (
        <p className="feature-note">No drafts yet — use the form to start one.</p>
      ) : (
        <div className="dashboard-goal-list">
          {drafts.map((draft) => (
            <DraftCard
              key={draft.id}
              draft={draft}
              onEdit={() => {
                onEdit(draft.id);
              }}
              onPublish={() => {
                onPublish(draft.id);
              }}
              onDiscard={() => {
                onDiscard(draft.id);
              }}
              isPublishing={publishingId === draft.id}
              isDiscarding={discardingId === draft.id}
            />
          ))}
        </div>
      )}
      {published.length > 0 && (
        <>
          <h2>{published.length} published.</h2>
          <div className="dashboard-goal-list">
            {published.map((course) => (
              <PublishedCard
                key={course.id}
                course={course}
                onEdit={() => {
                  onEdit(course.id);
                }}
              />
            ))}
          </div>
        </>
      )}
    </aside>
  );
}
