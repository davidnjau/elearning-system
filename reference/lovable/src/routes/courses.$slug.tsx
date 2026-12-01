import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  Clock3,
  Globe2,
  LockKeyhole,
  MessageCircle,
  Star,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { DemoEnrollButton, PageFrame, SampleBadge, SkillList } from "@/components/academy-ui";
import { instructorSlug } from "@/lib/academy-features";
import { courses, getCourse } from "@/lib/academy-data";

export const Route = createFileRoute("/courses/$slug")({
  head: ({ params }) => {
    const course = getCourse(params.slug);
    const title = course ? `${course.title} · CENTOP ACADEMY` : "Course · CENTOP ACADEMY";
    const description =
      course?.tagline ?? "Explore practical learning for your next chapter at CENTOP ACADEMY.";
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
});

function CourseDetailPage() {
  const { slug } = Route.useParams();
  const course = getCourse(slug);
  if (!course)
    return (
      <PageFrame>
        <section className="not-found-course wrap">
          <span className="eyebrow">A little detour</span>
          <h1>That course isn't in this sample.</h1>
          <p>Explore the course library and find a new starting point.</p>
          <Button asChild>
            <Link to="/courses">
              <ArrowLeft size={16} /> Back to courses
            </Link>
          </Button>
        </section>
      </PageFrame>
    );
  const relatedCourses = courses
    .filter((item) => item.slug !== course.slug && item.category === course.category)
    .slice(0, 2);
  const extraCourses =
    relatedCourses.length < 2
      ? courses
          .filter((item) => item.slug !== course.slug && !relatedCourses.includes(item))
          .slice(0, 3 - relatedCourses.length)
      : [];
  const selectedRelated = [...relatedCourses, ...extraCourses].slice(0, 2);

  return (
    <PageFrame>
      <div className="detail-breadcrumb wrap">
        <Link to="/courses">
          <ArrowLeft size={14} /> All courses
        </Link>
        <span>/</span>
        <span>{course.category}</span>
        <span>/</span>
        <span className="breadcrumb-current">{course.title}</span>
        <SampleBadge />
      </div>
      <section className="detail-hero wrap">
        <div className="detail-hero-copy">
          <Badge
            variant="secondary"
            className={`category-chip detail-category chip-${course.category.toLowerCase().replace(" ", "-")}`}
          >
            {course.category}
          </Badge>
          <h1>{course.title}</h1>
          <p>{course.tagline}</p>
          <div className="detail-hero-meta">
            <span>
              <Star size={15} fill="currentColor" /> 4.9{" "}
              <span className="muted-inline">(sample reviews)</span>
            </span>
            <i />{" "}
            <span>
              <UsersRound size={15} /> {course.learners} sample learners
            </span>
          </div>
          <div className="detail-instructor-line">
            <span className="detail-mini-avatar">
              {course.instructor
                .split(" ")
                .map((part) => part[0])
                .slice(0, 2)
                .join("")}
            </span>
            <span>
              Created by{" "}
              <strong>
                <Link to="/instructors/$slug" params={{ slug: instructorSlug(course.instructor) }}>
                  {course.instructor}
                </Link>
              </strong>
              <small>{course.instructorRole}</small>
            </span>
          </div>
        </div>
        <div className="detail-hero-image">
          <img
            src={course.image}
            alt={`Sample course image for ${course.title}`}
            width={1024}
            height={768}
          />
          <span className="image-label">Sample course</span>
          <span className="hero-image-index">
            01 <span>/ 06</span>
          </span>
        </div>
      </section>

      <div className="detail-body wrap">
        <div className="detail-main">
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
              <p>
                Small steps, thoughtful questions and practical ways to bring what you learn into
                your day.
              </p>
              <span className="detail-sample-note">
                <span>✳</span> This course and its details are illustrative sample content.
              </span>
            </div>
          </section>
          <section className="detail-section outcomes-section">
            <div className="detail-section-heading compact">
              <span className="eyebrow">A few things you'll be able to do</span>
              <h2>Take something with you.</h2>
            </div>
            <SkillList skills={course.skills} />
          </section>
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
                  {course.duration} · {course.durationHours} hours
                </strong>
              </div>
              <div className="info-item">
                <span>
                  <BookOpen size={17} />
                </span>
                <small>Format & level</small>
                <strong>
                  {course.format} · {course.level}
                </strong>
              </div>
              <div className="info-item">
                <span>
                  <Globe2 size={17} />
                </span>
                <small>Language</small>
                <strong>{course.language}</strong>
              </div>
              <div className="info-item">
                <span>
                  <Award size={17} />
                </span>
                <small>You'll earn</small>
                <strong>{course.certificate}</strong>
              </div>
            </div>
          </section>
          <section className="detail-section audience-section">
            <div className="audience-stamp">
              <UsersRound size={21} />
            </div>
            <div>
              <span className="eyebrow">Who this is for</span>
              <h2>
                For the curious, the doers, the <em>let's-try-it people.</em>
              </h2>
              <p>{course.audience}</p>
            </div>
          </section>
          <section className="detail-section curriculum-section">
            <div className="detail-section-heading compact">
              <span className="eyebrow">A look inside</span>
              <h2>The path ahead.</h2>
              <p>
                {course.modules} sample modules · {course.lessons} sample lessons
              </p>
            </div>
            <Accordion type="single" collapsible className="curriculum-list">
              {course.curriculum.map((module, index) => (
                <AccordionItem
                  key={module.title}
                  value={`module-${index}`}
                  className="curriculum-module"
                >
                  <AccordionTrigger className="module-trigger">
                    <span>
                      <span className="module-index">{String(index + 1).padStart(2, "0")}</span>
                      <span className="module-title-group">
                        <strong>{module.title}</strong>
                        <small>
                          {module.lessons.length} lessons · {module.lessons.length * 14} min
                        </small>
                      </span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="module-lessons">
                    {module.lessons.map((lesson, lessonIndex) => (
                      <div className="lesson-row" key={lesson.title}>
                        <span className="lesson-play">
                          <BookOpen size={12} />
                        </span>
                        <span>{lesson.title}</span>
                        <span className="lesson-time">{lesson.time}</span>
                        {index === 0 && lessonIndex === 0 ? (
                          <span className="preview-lesson">Preview</span>
                        ) : (
                          <LockKeyhole size={13} className="lesson-lock" />
                        )}
                      </div>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
          <section className="detail-section reviews-section">
            <div className="detail-section-heading compact">
              <span className="eyebrow">Kind words, sample voices</span>
              <h2>Learner notes.</h2>
            </div>
            <article className="review-card">
              <div className="review-stars" aria-label="5 out of 5 stars">
                <Star />
                <Star />
                <Star />
                <Star />
                <Star />
              </div>
              <p>
                “It helped me turn a big, fuzzy idea into a couple of clear things I could try right
                away.”
              </p>
              <div className="review-author">
                <span className="review-avatar">JM</span>
                <span>
                  <strong>Sample learner, J. M.</strong>
                  <small>Illustrative review · {course.title}</small>
                </span>
                <span className="review-disclaimer">Sample review</span>
              </div>
            </article>
          </section>
          <section className="detail-section faq-section">
            <div className="detail-section-heading compact">
              <span className="eyebrow">A few good questions</span>
              <h2>Before you jump in.</h2>
            </div>
            <Accordion type="single" collapsible className="faq-list">
              <AccordionItem value="time">
                <AccordionTrigger>How much time should I set aside?</AccordionTrigger>
                <AccordionContent>
                  The sample course takes about {course.durationHours} hours to complete. The timing
                  is illustrative; learn on your own schedule.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="certificate">
                <AccordionTrigger>Does this sample course include a certificate?</AccordionTrigger>
                <AccordionContent>
                  The sample course includes an illustrative {course.certificate.toLowerCase()}.
                  Complete all sample lessons to view an illustrative certificate. Public lookup
                  checks sample records only, not real qualifications.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="fee">
                <AccordionTrigger>
                  Is the course really{" "}
                  {course.price === 0 ? "free" : `KSh ${course.price.toLocaleString("en-KE")}`}?
                </AccordionTrigger>
                <AccordionContent>
                  The listed fee is sample information only. This preview does not accept payments
                  or create real enrollments. Sample lesson progress is temporary.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </section>
        </div>
        <aside className="enroll-aside">
          <div className="enroll-card">
            <div className="enroll-card-image">
              <img src={course.image} alt="" width={1024} height={768} />
              <span>Your next chapter</span>
            </div>
            <div className="enroll-card-body">
              <span className="enroll-start">
                <span className="start-pip" /> Start anytime
              </span>
              <div className="enroll-price">
                {course.price === 0 ? (
                  <>
                    <strong>Free</strong>
                    <small>Sample course</small>
                  </>
                ) : (
                  <>
                    <strong>KSh {course.price.toLocaleString("en-KE")}</strong>
                    <small>Sample course fee</small>
                  </>
                )}
              </div>
              <DemoEnrollButton course={course} />
              <span className="enroll-safe-note">
                <LockKeyhole size={13} /> No payment or enrollment in preview
              </span>
              <div className="enroll-includes">
                <strong>Inside this sample course</strong>
                <span>
                  <BookOpen size={15} /> {course.modules} modules · {course.lessons} lessons
                </span>
                <span>
                  <Award size={15} /> Certificate of completion
                </span>
                <span>
                  <Clock3 size={15} /> Learn at your own pace
                </span>
              </div>
              <div className="enroll-help">
                <MessageCircle size={14} />
                <span>
                  Have a question?
                  <br />
                  <a href="mailto:hello@centop.example">Talk to our sample team</a>
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section className="related-section">
        <div className="wrap">
          <div className="related-heading">
            <div>
              <span className="eyebrow">Keep exploring</span>
              <h2>More good places to begin.</h2>
            </div>
            <Link to="/courses">
              View all courses <ArrowRight size={15} />
            </Link>
          </div>
          <div className="related-grid">
            {selectedRelated.map((item) => (
              <article className="related-card" key={item.slug}>
                <Link
                  to="/courses/$slug"
                  params={{ slug: item.slug }}
                  className="related-card-link"
                >
                  <img src={item.image} alt="" loading="lazy" width={1024} height={768} />
                  <span className="related-label">{item.category} · SAMPLE</span>
                  <h3>{item.title}</h3>
                  <span className="related-card-bottom">
                    {item.duration} <ArrowRight size={15} />
                  </span>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <div className="mobile-enroll-bar">
        <div>
          <span>{course.price === 0 ? "Free" : `KSh ${course.price.toLocaleString("en-KE")}`}</span>
          <small>Sample course · No payment</small>
        </div>
        <DemoEnrollButton course={course} />
      </div>
    </PageFrame>
  );
}
