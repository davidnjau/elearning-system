import type { CourseSummary } from "@centop/contracts";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";

import { Card, CardContent } from "../ui/card.js";

const CATEGORY_CHIP_CLASS: Record<string, string> = {
  agriculture: "chip-agriculture",
  sustainability: "chip-sustainability",
  "business-skills": "chip-business",
};

const FORMAT_LABEL: Record<CourseSummary["format"], string> = {
  SELF_PACED: "Self-paced",
  LIVE: "Live",
  HYBRID: "Hybrid",
};

const LANGUAGE_NAME: Record<string, string> = {
  en: "English",
  sw: "Kiswahili",
  fr: "Français",
};

function formatPrice(course: CourseSummary): string {
  if (course.isFree) return "Free";
  const major = course.priceMinor / 100;
  return `KSh ${major.toLocaleString("en-KE")}`;
}

/// Never rounds minutes up into a misleading hour (e.g. 30min must not show
/// as "1h") — confirmed via a QA report that found exactly this.
function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (hours === 0) return `${String(remainder)}min`;
  if (remainder === 0) return `${String(hours)}h`;
  return `${String(hours)}h ${String(remainder)}min`;
}

/// e.g. "4 modules · 4 weeks · Field action plan" — falls back to a lesson
/// count + hours when a course has no real duration/capstone data yet
/// (instructor-created drafts before they're given those fields).
function formatCourseMeta(course: CourseSummary): string {
  const moduleLabel = `${String(course.moduleCount)} module${course.moduleCount === 1 ? "" : "s"}`;
  if (course.durationWeeks) {
    const parts = [moduleLabel, `${String(course.durationWeeks)} weeks`];
    if (course.capstoneProject) parts.push(course.capstoneProject);
    return parts.join(" · ");
  }
  return `${moduleLabel} · ${String(course.lessonCount)} lessons · ${formatDuration(course.durationMinutes)}`;
}

export function CourseCard({
  course,
  featured = false,
}: {
  course: CourseSummary;
  featured?: boolean;
}) {
  return (
    <Card className={`course-card ${featured ? "course-card-featured" : ""}`}>
      <Link
        to="/courses/$slug"
        params={{ slug: course.slug }}
        className="course-card-link"
        aria-label={`Learn more about ${course.title}`}
      >
        <div className="course-photo-wrap">
          <img
            src={course.thumbnailUrl ?? "/images/courses/placeholder.jpg"}
            alt=""
            className="course-photo"
            loading="lazy"
            width={1024}
            height={768}
          />
          <span
            className={`category-chip ${CATEGORY_CHIP_CLASS[course.category.slug] ?? "chip-agriculture"}`}
          >
            {course.category.name}
          </span>
          <span className="course-price">{formatPrice(course)}</span>
        </div>
        <CardContent className="course-card-content">
          <div className="course-tag-row">
            <span>{FORMAT_LABEL[course.format]}</span>
            <i /> <span>{LANGUAGE_NAME[course.language] ?? course.language}</span>
          </div>
          <h3>{course.title}</h3>
          <p className="course-tagline">{course.subtitle}</p>
          <div className="course-meta">
            <span>
              <BookOpen size={14} /> {formatCourseMeta(course)}
            </span>
          </div>
          <div className="course-card-bottom">
            <span className="assessment-note">{course.instructor.name}</span>
            <span className="course-arrow">
              <ArrowRight size={17} />
            </span>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
