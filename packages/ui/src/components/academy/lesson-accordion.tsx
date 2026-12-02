import type { CourseCurriculum } from "@centop/contracts";
import { Link } from "@tanstack/react-router";
import { LockKeyhole, Play } from "lucide-react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion.js";

export function LessonAccordion({
  curriculum,
  courseSlug,
}: {
  curriculum: CourseCurriculum;
  courseSlug: string;
}) {
  return (
    <Accordion type="single" collapsible className="curriculum-list">
      {curriculum.modules.map((module, index) => {
        const moduleDurationMinutes = module.lessons.reduce(
          (sum, lesson) => sum + lesson.durationMinutes,
          0,
        );
        return (
          <AccordionItem
            key={module.title}
            value={`module-${String(index)}`}
            className="curriculum-module"
          >
            <AccordionTrigger className="module-trigger">
              <span>
                <span className="module-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="module-title-group">
                  <strong>{module.title}</strong>
                  <small>
                    {module.lessons.length} lessons · {moduleDurationMinutes} min
                  </small>
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent className="module-lessons">
              {module.lessons.map((lesson) => (
                <div className="lesson-row" key={lesson.title}>
                  <span className="lesson-play">
                    <Play size={12} fill="currentColor" />
                  </span>
                  <span>{lesson.title}</span>
                  <span className="lesson-time">{lesson.durationMinutes} min</span>
                  {lesson.isPreview ? (
                    <Link
                      to="/learn/$slug"
                      params={{ slug: courseSlug }}
                      className="preview-lesson"
                    >
                      Preview
                    </Link>
                  ) : (
                    <LockKeyhole size={13} className="lesson-lock" />
                  )}
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
