import { describe, expect, it } from "vitest";
import { getLessonAccess, initialApprovalRequests } from "./course-access";

const base = {
  courseSlug: "climate-smart-farming",
  moduleIndex: 2,
  lessonIndex: 7,
  lessonTitle: "Water-smart choices",
  learnerId: "amina",
  completedLessons: 7,
};

describe("sample lesson access", () => {
  it("keeps an approval lesson locked while its request is pending", () => {
    const access = getLessonAccess({ ...base, approvalRequests: initialApprovalRequests });
    expect(access.locked).toBe(true);
    expect(access.reasons).toContain("Waiting for instructor approval.");
    expect(access.approval?.status).toBe("pending");
  });
  it("unlocks an approval lesson when the instructor approves the request", () => {
    const requests = initialApprovalRequests.map((request) =>
      request.id === "sample-approval-john-farming"
        ? { ...request, status: "approved" as const }
        : request,
    );
    expect(getLessonAccess({ ...base, approvalRequests: requests }).locked).toBe(false);
  });
  it("explains the concrete quiz score required to unlock", () => {
    const access = getLessonAccess({
      ...base,
      lessonIndex: 8,
      lessonTitle: "Designing for your context",
      approvalRequests: [],
    });
    expect(access.locked).toBe(true);
    expect(access.reasons[0]).toContain("70%");
  });
  it("allows a quiz lock after the learner achieves its minimum score", () => {
    const access = getLessonAccess({
      ...base,
      lessonIndex: 8,
      lessonTitle: "Designing for your context",
      approvalRequests: [],
      quizScores: { "amina:climate-smart-farming:climate-smart-farming-lesson-5": 70 },
    });
    expect(access.locked).toBe(false);
  });
});
