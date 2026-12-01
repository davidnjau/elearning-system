import { describe, expect, it } from "vitest";
import { adminOverview } from "@/lib/admin-data";
import { sampleLearners } from "@/lib/learner-data";
import { courses } from "@/lib/academy-data";

describe("adminOverview", () => {
  it("counts every sample learner enrollment", () => {
    expect(adminOverview(sampleLearners).enrollments).toBe(5);
  });
  it("sums revenue in KSh from enrolled course prices", () => {
    const slugs = sampleLearners.flatMap((l) => l.enrollments.map((e) => e.slug));
    const expected = slugs.reduce(
      (s, slug) => s + (courses.find((c) => c.slug === slug)?.price ?? 0),
      0,
    );
    expect(adminOverview(sampleLearners).revenue).toBe(expected);
  });
});
