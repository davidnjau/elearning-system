import type { CourseSummary } from "@centop/contracts";
import { SectionHeading } from "@centop/ui";
import { useMemo, useState } from "react";

import { CourseTile } from "./course-tile.js";

export function FeaturedCoursesSection({ courses }: { courses: CourseSummary[] }) {
  const categories = useMemo(() => {
    const seen = new Map<string, string>();
    for (const course of courses) seen.set(course.category.slug, course.category.name);
    return [...seen.entries()].map(([slug, name]) => ({ slug, name }));
  }, [courses]);

  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const visible = activeSlug ? courses.filter((c) => c.category.slug === activeSlug) : courses;

  return (
    <section className="section-pad wrap lp-courses-section" id="courses">
      <SectionHeading
        eyebrow="Explore courses"
        title="Start with what you need right now."
        href="/courses"
        linkText="All courses"
      />
      <div className="lp-filter-pills" role="group" aria-label="Filter courses by category">
        <button
          type="button"
          className={activeSlug === null ? "is-active" : undefined}
          onClick={() => {
            setActiveSlug(null);
          }}
        >
          All
        </button>
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            className={activeSlug === category.slug ? "is-active" : undefined}
            onClick={() => {
              setActiveSlug(category.slug);
            }}
          >
            {category.name}
          </button>
        ))}
      </div>
      <div className="lp-course-grid">
        {visible.map((course, index) => (
          <CourseTile key={course.slug} course={course} index={index} />
        ))}
      </div>
    </section>
  );
}
