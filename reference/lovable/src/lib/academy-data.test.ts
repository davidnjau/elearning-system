import { describe, expect, it } from "vitest";
import { articles, courses, instructors } from "@/lib/academy-data";

describe("Centafrque Academy sample content", () => {
  it("includes six sample courses across three learning paths", () => {
    expect(courses).toHaveLength(6);
    expect(new Set(courses.map((course) => course.category))).toEqual(
      new Set(["Agriculture", "Sustainability", "Business skills"]),
    );
  });

  it("includes six sample instructors and three sample articles", () => {
    expect(instructors).toHaveLength(6);
    expect(articles).toHaveLength(3);
  });
});
