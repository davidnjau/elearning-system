import type { CourseDetail } from "@centop/contracts";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  SkillList,
} from "@centop/ui";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Clock3, Globe2, UsersRound } from "lucide-react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { CourseCurriculumSection } from "../../features/course-detail/components/curriculum.js";
import { EnrollCard } from "../../features/course-detail/components/enroll-card.js";
import { CourseDetailHero } from "../../features/course-detail/components/hero.js";
import { RelatedCourses } from "../../features/course-detail/components/related.js";
import {
  courseCurriculumQueryOptions,
  courseDetailQueryOptions,
  useCourseCurriculum,
  useCourseDetail,
} from "../../features/course-detail/hooks/use-course-detail.js";
import { useEnrollAction } from "../../features/course-detail/hooks/use-enroll-action.js";
import { useRelatedCourses } from "../../features/course-detail/hooks/use-related-courses.js";
import { formatDuration } from "../../lib/format-duration.js";
import { languageName } from "../../lib/language-name.js";

const FORMAT_LEVEL_LABEL: Record<string, string> = {
  SELF_PACED: "Self-paced",
  LIVE: "Live",
  HYBRID: "Hybrid",
  INTRODUCTORY: "Introductory",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};

export const Route = createFileRoute("/courses/$slug")({
  loader: async ({ context, params }): Promise<CourseDetail> => {
    const [course] = await Promise.all([
      context.queryClient.query({ ...courseDetailQueryOptions(params.slug), staleTime: "static" }),
      context.queryClient.query({
        ...courseCurriculumQueryOptions(params.slug),
        staleTime: "static",
      }),
    ]);
    // notFound() returns a plain options object by design, not an Error — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!course) throw notFound();
    return course;
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.title} · CENTOP ACADEMY` : "Course · CENTOP ACADEMY";
    const description =
      loaderData?.subtitle ?? "Explore practical learning for your next chapter at CENTOP ACADEMY.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: CourseDetailPage,
  notFoundComponent: CourseDetailNotFound,
});

function CourseDetailPage() {
  const { slug } = Route.useParams();
  const { data: course } = useCourseDetail(slug);
  const { data: curriculum } = useCourseCurriculum(slug);
  const related = useRelatedCourses(slug, course?.category.slug ?? "");

  if (!course) return null;

  return <CourseDetailView course={course} curriculum={curriculum} related={related} />;
}

function CourseDetailView({
  course,
  curriculum,
  related,
}: {
  course: CourseDetail;
  curriculum: ReturnType<typeof useCourseCurriculum>["data"];
  related: ReturnType<typeof useRelatedCourses>;
}) {
  const mobileEnroll = useEnrollAction(course);

  return (
    <AppPageFrame>
      <CourseDetailHero course={course} />

      <div className="detail-body wrap">
        <div className="detail-main">
          {course.description && (
            <section className="detail-section about-section" id="about">
              <div className="detail-section-heading">
                <span className="eyebrow">A little about this one</span>
                <h2>
                  Learn something useful.
                  <br />
                  <em>Put it to work.</em>
                </h2>
              </div>
              <div className="detail-about-copy">
                <p>{course.description}</p>
              </div>
            </section>
          )}

          {course.outcomes.length > 0 && (
            <section className="detail-section outcomes-section">
              <div className="detail-section-heading compact">
                <span className="eyebrow">A few things you&apos;ll be able to do</span>
                <h2>Take something with you.</h2>
              </div>
              <SkillList skills={course.outcomes} />
            </section>
          )}

          <section className="detail-section details-table-section">
            <div className="detail-section-heading compact">
              <span className="eyebrow">The useful details</span>
              <h2>Before you begin.</h2>
            </div>
            <div className="detail-info-grid">
              <div className="info-item">
                <span>
                  <Clock3 size={17} />
                </span>
                <small>Learning time</small>
                <strong>
                  {course.durationWeeks
                    ? `${String(course.durationWeeks)} weeks · ${formatDuration(course.durationMinutes)}`
                    : formatDuration(course.durationMinutes)}
                </strong>
              </div>
              <div className="info-item">
                <span>
                  <BookOpen size={17} />
                </span>
                <small>Format &amp; level</small>
                <strong>
                  {FORMAT_LEVEL_LABEL[course.format] ?? course.format} ·{" "}
                  {FORMAT_LEVEL_LABEL[course.level] ?? course.level}
                </strong>
              </div>
              <div className="info-item">
                <span>
                  <Globe2 size={17} />
                </span>
                <small>Language</small>
                <strong>{languageName(course.language)}</strong>
              </div>
              {course.capstoneProject && (
                <div className="info-item">
                  <span>
                    <BookOpen size={17} />
                  </span>
                  <small>End project</small>
                  <strong>{course.capstoneProject}</strong>
                </div>
              )}
            </div>
          </section>

          {course.audience && (
            <section className="detail-section audience-section">
              <div className="audience-stamp">
                <UsersRound size={21} />
              </div>
              <div>
                <span className="eyebrow">Who this is for</span>
                <h2>
                  For the curious, the doers, the <em>let&apos;s-try-it people.</em>
                </h2>
                <p>{course.audience}</p>
              </div>
            </section>
          )}

          {curriculum && (
            <CourseCurriculumSection curriculum={curriculum} courseSlug={course.slug} />
          )}

          <section className="detail-section faq-section">
            <div className="detail-section-heading compact">
              <span className="eyebrow">A few good questions</span>
              <h2>Before you jump in.</h2>
            </div>
            <Accordion type="single" collapsible className="faq-list">
              <AccordionItem value="time">
                <AccordionTrigger>How much time should I set aside?</AccordionTrigger>
                <AccordionContent>
                  This course takes about {formatDuration(course.durationMinutes)} to complete.
                  Learn on your own schedule.
                </AccordionContent>
              </AccordionItem>
              {course.isFree ? (
                <AccordionItem value="fee">
                  <AccordionTrigger>Is the course really free?</AccordionTrigger>
                  <AccordionContent>
                    Yes — this course has no fee. Enroll any time, no payment details needed.
                  </AccordionContent>
                </AccordionItem>
              ) : (
                <AccordionItem value="fee">
                  <AccordionTrigger>
                    What does the KSh {(course.priceMinor / 100).toLocaleString("en-KE")} fee cover?
                  </AccordionTrigger>
                  <AccordionContent>
                    The listed fee covers full access to this course, once enrolled. There&apos;s no
                    payment gateway connected yet, so checkout confirms enrollment directly — no
                    charge is made.
                  </AccordionContent>
                </AccordionItem>
              )}
            </Accordion>
          </section>
        </div>
        <aside className="enroll-aside">
          <EnrollCard course={course} />
        </aside>
      </div>

      <RelatedCourses courses={related} />

      <div className="mobile-enroll-bar">
        <div>
          <span>
            {course.isFree ? "Free" : `KSh ${(course.priceMinor / 100).toLocaleString("en-KE")}`}
          </span>
        </div>
        <Button disabled={mobileEnroll.disabled} onClick={mobileEnroll.onClick}>
          {mobileEnroll.label}
        </Button>
      </div>
    </AppPageFrame>
  );
}

function CourseDetailNotFound() {
  return (
    <AppPageFrame>
      <section className="not-found-course wrap">
        <span className="eyebrow">A little detour</span>
        <h1>That course doesn&apos;t exist.</h1>
        <p>Explore the course library and find a new starting point.</p>
        <Button asChild>
          <Link to="/courses">
            <ArrowLeft size={16} /> Back to courses
          </Link>
        </Button>
      </section>
    </AppPageFrame>
  );
}
