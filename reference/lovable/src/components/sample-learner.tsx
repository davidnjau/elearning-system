import { createContext, useContext, useState, type ReactNode } from "react";
import { ArrowRight, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  applySampleCheckout,
  completeNextLesson,
  sampleLearners,
  toggleLearningGoal,
  type SampleLearner,
  type SamplePaymentStatus,
} from "@/lib/learner-data";
import { initialApprovalRequests, type ApprovalRequest } from "@/lib/course-access";

type LearnerContextValue = {
  learner: SampleLearner | null;
  signIn: (id: string) => void;
  signOut: () => void;
  toggleGoal: (id: string) => void;
  completeLesson: (slug: string, index: number) => void;
  checkout: (slug: string, status: SamplePaymentStatus) => void;
  approvalRequests: ApprovalRequest[];
  requestApproval: (
    courseSlug: string,
    courseTitle: string,
    itemId: string,
    itemTitle: string,
  ) => void;
  resolveApproval: (id: string, status: "approved" | "rejected", note?: string) => void;
};
const LearnerContext = createContext<LearnerContextValue | null>(null);

// Deliberately transient: this is profile selection, not an authentication boundary.
export function SampleLearnerProvider({ children }: { children: ReactNode }) {
  const [learner, setLearner] = useState<SampleLearner | null>(null);
  const [approvalRequests, setApprovalRequests] =
    useState<ApprovalRequest[]>(initialApprovalRequests);

  function signIn(id: string) {
    const selected = sampleLearners.find((item) => item.id === id);
    if (selected) setLearner({ ...selected, goals: selected.goals.map((goal) => ({ ...goal })) });
  }
  function toggleGoal(id: string) {
    setLearner((current) =>
      current ? { ...current, goals: toggleLearningGoal(current.goals, id) } : null,
    );
  }
  function completeLesson(slug: string, index: number) {
    setLearner((current) =>
      current
        ? { ...current, enrollments: completeNextLesson(current.enrollments, slug, index) }
        : null,
    );
  }
  function checkout(slug: string, status: SamplePaymentStatus) {
    setLearner((current) =>
      current
        ? { ...current, enrollments: applySampleCheckout(current.enrollments, slug, status) }
        : null,
    );
  }
  function requestApproval(
    courseSlug: string,
    courseTitle: string,
    itemId: string,
    itemTitle: string,
  ) {
    if (!learner) return;
    setApprovalRequests((current) => {
      const existing = current.find(
        (item) =>
          item.learnerId === learner.id && item.courseSlug === courseSlug && item.itemId === itemId,
      );
      if (existing) {
        const { note: _note, ...withoutNote } = existing;
        return current.map((item) =>
          item.id === existing.id
            ? { ...withoutNote, requestedAt: "Just now", status: "pending" as const }
            : item,
        );
      }
      const request: ApprovalRequest = {
        id: `approval-${Date.now()}`,
        learnerId: learner.id,
        learnerName: learner.name,
        courseSlug,
        courseTitle,
        itemId,
        itemTitle,
        requestedAt: "Just now",
        status: "pending",
      };
      return [request, ...current];
    });
  }
  function resolveApproval(id: string, status: "approved" | "rejected", note?: string) {
    setApprovalRequests((current) =>
      current.map((request) => {
        if (request.id !== id) return request;
        const { note: _oldNote, ...withoutNote } = request;
        return {
          ...withoutNote,
          status,
          ...(status === "rejected" && note?.trim() ? { note: note.trim() } : {}),
        };
      }),
    );
  }

  return (
    <LearnerContext.Provider
      value={{
        learner,
        signIn,
        signOut: () => setLearner(null),
        toggleGoal,
        completeLesson,
        checkout,
        approvalRequests,
        requestApproval,
        resolveApproval,
      }}
    >
      {children}
    </LearnerContext.Provider>
  );
}

export function useSampleLearner() {
  const context = useContext(LearnerContext);
  if (!context) throw new Error("Sample learner provider is required");
  return context;
}

export function SampleLoginChoices({ onSelect }: { onSelect?: () => void }) {
  const { signIn } = useSampleLearner();
  return (
    <div className="sample-login-choices">
      {sampleLearners.map((profile) => (
        <Button
          variant="outline"
          className="sample-login-choice"
          key={profile.id}
          onClick={() => {
            signIn(profile.id);
            onSelect?.();
          }}
        >
          <span className={`learner-avatar learner-avatar-${profile.id}`}>
            <UserRound size={20} />
          </span>
          <span>
            <strong>Continue as {profile.name}</strong>
            <small>{profile.focus}</small>
          </span>
          <ArrowRight size={17} />
        </Button>
      ))}
    </div>
  );
}
