import type { CourseSummary } from "@centop/contracts";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Clock3, Sprout } from "lucide-react";

import { formatDuration } from "../../../lib/format-duration.js";

/// Cycles by card position, not by category — matches the reference's
/// pastel-block course grid, where three Agriculture cards in a row still
/// get three different colors.
const TILE_COLORS = ["mint", "leaf", "sky", "peach", "gold"] as const;

const LEVEL_LABEL: Record<CourseSummary["level"], string> = {
  INTRODUCTORY: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

function formatPrice(course: CourseSummary): string {
  if (course.isFree) return "Free";
  return `KSh ${(course.priceMinor / 100).toLocaleString("en-KE")}`;
}

export function CourseTile({ course, index }: { course: CourseSummary; index: number }) {
  const color = TILE_COLORS[index % TILE_COLORS.length] ?? "mint";

  return (
    <Link to="/courses/$slug" params={{ slug: course.slug }} className="lp-course-tile">
      <div className={`lp-course-tile-art lp-course-tile-art-${color}`}>
        <Sprout size={28} aria-hidden="true" />
        <span className="lp-course-tile-price">{formatPrice(course)}</span>
      </div>
      <div className="lp-course-tile-body">
        <span className="lp-course-tile-meta">
          {course.category.name} · {LEVEL_LABEL[course.level]}
        </span>
        <h3>{course.title}</h3>
        <span className="lp-course-tile-instructor">by {course.instructor.name}</span>
        <div className="lp-course-tile-bottom">
          <span>
            <BookOpen size={13} /> {course.lessonCount} lesson{course.lessonCount === 1 ? "" : "s"}
          </span>
          <span>
            <Clock3 size={13} /> {formatDuration(course.durationMinutes)}
          </span>
          <ArrowRight size={15} className="lp-course-tile-arrow" />
        </div>
      </div>
    </Link>
  );
}
