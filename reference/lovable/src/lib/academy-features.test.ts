import { describe, expect, it } from "vitest";
import { completeNextLesson, sampleLearners } from "./learner-data";
import {
  findSampleCertificate,
  getInstructor,
  instructorCourses,
  learnerCertificates,
} from "./academy-features";

describe("sample academy learning features", () => {
  it("uses John Mungai for the first sample learner", () => {
    expect(sampleLearners[0]?.name).toBe("John Mungai");
    expect(sampleLearners[0]?.initials).toBe("JM");
  });
  it("uses David Njau for the second sample learner", () => {
    expect(sampleLearners[1]?.name).toBe("David Njau");
    expect(sampleLearners[1]?.initials).toBe("DN");
  });
  it("completes the next lesson without mutating the original enrollment", () => {
    const original = [{ slug: "climate-smart-farming", completedLessons: 7 }];
    expect(completeNextLesson(original, "climate-smart-farming", 7)[0]?.completedLessons).toBe(8);
    expect(original[0]?.completedLessons).toBe(7);
  });
  it("does not count repeat or skipped lessons as completion", () => {
    const original = [{ slug: "climate-smart-farming", completedLessons: 7 }];
    expect(completeNextLesson(original, "climate-smart-farming", 3)).toEqual(original);
    expect(completeNextLesson(original, "climate-smart-farming", 9)).toEqual(original);
  });
  it("adds a sample enrollment when its first lesson is completed", () => {
    expect(completeNextLesson([], "small-business-finance", 0)).toEqual([
      { slug: "small-business-finance", completedLessons: 1 },
    ]);
  });
  it("shows certificates only for all actual lessons completed", () => {
    const amina = sampleLearners[0];
    if (!amina) throw new Error("Missing sample learner");
    expect(learnerCertificates(amina).map((item) => item.id)).toEqual([
      "SAMPLE-amina-community-composting",
    ]);
    expect(
      learnerCertificates({
        ...amina,
        enrollments: [{ slug: "climate-smart-farming", completedLessons: 11 }],
      }),
    ).toHaveLength(0);
    expect(
      learnerCertificates({
        ...amina,
        enrollments: [{ slug: "climate-smart-farming", completedLessons: 12 }],
      }),
    ).toHaveLength(1);
  });
  it("publicly finds a known sample record and rejects unknown IDs", () => {
    expect(findSampleCertificate("SAMPLE-amina-community-composting", null)?.learnerName).toBe(
      "John Mungai",
    );
    expect(findSampleCertificate("unknown", null)).toBeUndefined();
  });
  it("connects an instructor profile to their course", () => {
    expect(getInstructor("amina-wekesa")?.name).toBe("Amina Wekesa");
    expect(instructorCourses("Amina Wekesa")[0]?.slug).toBe("climate-smart-farming");
  });
});
