import type { CourseCurriculum } from "@centop/contracts";
import { LessonAccordion } from "@centop/ui";

export function CourseCurriculumSection({
  curriculum,
  courseSlug,
}: {
  curriculum: CourseCurriculum;
  courseSlug: string;
}) {
  return (
    <section className="detail-section curriculum-section">
      <div className="detail-section-heading compact">
        <span className="eyebrow">A look inside</span>
        <h2>The path ahead.</h2>
        <p>
          {curriculum.modules.length} modules · {curriculum.totalLessonCount} lessons ·{" "}
          {curriculum.totalDurationMinutes} min
        </p>
      </div>
      <LessonAccordion curriculum={curriculum} courseSlug={courseSlug} />
    </section>
  );
}
