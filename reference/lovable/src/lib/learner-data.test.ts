import { describe, expect, it } from "vitest";
import {
  applySampleCheckout,
  enrollmentProgress,
  sampleLearners,
  toggleLearningGoal,
} from "./learner-data";

describe("sample learner dashboard", () => {
  it("enrolls at zero progress only after sample payment confirmation", () => {
    expect(applySampleCheckout([], "climate-smart-farming", "confirmed")).toEqual([
      { slug: "climate-smart-farming", completedLessons: 0 },
    ]);
  });
  it("does not enroll failed or cancelled payments", () => {
    expect(applySampleCheckout([], "climate-smart-farming", "failed")).toEqual([]);
    expect(applySampleCheckout([], "climate-smart-farming", "cancelled")).toEqual([]);
  });
  it("preserves existing progress and rejects unknown courses", () => {
    const existing = [{ slug: "climate-smart-farming", completedLessons: 7 }];
    expect(applySampleCheckout(existing, "climate-smart-farming", "confirmed")).toEqual(existing);
    expect(applySampleCheckout([], "unknown", "confirmed")).toEqual([]);
  });
  it("provides distinct direct sample learner profiles", () => {
    expect(sampleLearners.map((profile) => profile.id)).toEqual(["amina", "kwame"]);
    expect(sampleLearners[0]?.enrollments).toHaveLength(3);
    expect(sampleLearners[1]?.enrollments).toHaveLength(2);
  });
  it("calculates progress from actual sample curriculum lessons", () => {
    const progress = enrollmentProgress({ slug: "climate-smart-farming", completedLessons: 7 });
    expect(progress?.total).toBe(12);
    expect(progress?.percent).toBe(58);
    expect(progress?.nextLesson?.title).toBe("Water-smart choices");
  });
  it("bounds completion and handles missing sample courses", () => {
    expect(
      enrollmentProgress({ slug: "climate-smart-farming", completedLessons: 99 })?.percent,
    ).toBe(100);
    expect(
      enrollmentProgress({ slug: "climate-smart-farming", completedLessons: -2 })?.percent,
    ).toBe(0);
    expect(enrollmentProgress({ slug: "missing", completedLessons: 0 })).toBeNull();
  });
  it("toggles goals without changing the original sample data", () => {
    const goals = sampleLearners[0]?.goals;
    if (!goals) throw new Error("Missing sample learner goals");
    const next = toggleLearningGoal(goals, "soil");
    expect(next[0]?.complete).toBe(true);
    expect(goals[0]?.complete).toBe(false);
    expect(toggleLearningGoal(next, "soil")[0]?.complete).toBe(false);
  });
});
