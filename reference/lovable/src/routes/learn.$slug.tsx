import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, BookOpen, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PageFrame } from "@/components/academy-ui";
import { FeatureHeading, FeatureNav, featureHead } from "@/components/feature-ui";
import { SampleLoginChoices, useSampleLearner } from "@/components/sample-learner";
import { getCourse } from "@/lib/academy-data";
import { enrollmentProgress } from "@/lib/learner-data";
import { getLessonAccess } from "@/lib/course-access";

export const Route = createFileRoute("/learn/$slug")({
  head: ({ params }) =>
    featureHead(
      `Learn: ${getCourse(params.slug)?.title ?? "Course unavailable"}`,
      "Read sample lessons, follow unlock rules and track your learning progress at CENTOP ACADEMY.",
    ),
  component: CoursePlayer,
});

function CoursePlayer() {
  const { slug } = Route.useParams();
  const { learner, completeLesson, approvalRequests, requestApproval } = useSampleLearner();
  const course = getCourse(slug);
  const [selected, setSelected] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  if (!course)
    return (
      <PageFrame>
        <section className="academy-feature wrap">
          <FeatureHeading
            title="Course unavailable"
            copy="This course isn't part of the sample library."
          />
          <Button asChild>
            <Link to="/courses">Explore courses</Link>
          </Button>
        </section>
      </PageFrame>
    );
  if (!learner)
    return (
      <PageFrame>
        <FeatureNav />
        <section className="sample-login-page wrap">
          <FeatureHeading
            title="Start your next lesson."
            copy="Choose a sample learner. Progress lasts only for this visit."
          />
          <SampleLoginChoices />
        </section>
      </PageFrame>
    );
  const progress = enrollmentProgress(
    learner.enrollments.find((item) => item.slug === slug) ?? { slug, completedLessons: 0 },
  );
  if (!progress) return null;
  const lessons = course.curriculum.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson) => ({ ...lesson, module: module.title, moduleIndex })),
  );
  const index = Math.min(selected ?? progress.completed, lessons.length - 1);
  const lesson = lessons[index];
  if (!lesson) return null;
  const accessFor = (lessonIndex: number) => {
    const item = lessons[lessonIndex];
    if (!item) return null;
    return getLessonAccess({
      courseSlug: slug,
      moduleIndex: item.moduleIndex,
      lessonIndex,
      lessonTitle: item.title,
      learnerId: learner.id,
      completedLessons: progress.completed,
      approvalRequests,
    });
  };
  const access = accessFor(index);
  if (!access) return null;
  const done = index < progress.completed;
  const noteKey = `${learner.id}-${slug}-${index}`;

  function requestSelectedApproval() {
    if (access?.approvalItemId && access.approvalItemTitle)
      requestApproval(
        slug,
        course?.title ?? "Sample course",
        access.approvalItemId,
        access.approvalItemTitle,
      );
  }

  return (
    <PageFrame>
      <FeatureNav />
      <section className="academy-feature wrap">
        <div className="feature-actions">
          <Button variant="ghost" asChild>
            <Link to="/dashboard">
              <ArrowLeft size={15} /> My learning
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link
              to="/instructors/$slug"
              params={{
                slug: course.instructor
                  .toLowerCase()
                  .replace(/^sample /, "")
                  .replaceAll(" ", "-"),
              }}
            >
              Meet your instructor
            </Link>
          </Button>
        </div>
        <FeatureHeading
          title={course.title}
          copy={`${learner.name}'s sample learning path · ${progress.completed} of ${progress.total} lessons complete`}
        />
        <div className="player-layout">
          <article className="lesson-reading">
            {access.locked ? (
              <div className="lesson-locked" role="status">
                <span className="lesson-locked-icon">
                  <LockKeyhole size={28} />
                </span>
                <span className="eyebrow">Locked lesson · {lesson.time}</span>
                <h2>{lesson.title}</h2>
                <p>
                  This lesson is part of your sample path, but its unlock rules have not all been
                  met.
                </p>
                <ul className="lesson-lock-reasons">
                  {access.reasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
                {access.notes.map((note) => (
                  <div className="lesson-lock-note" key={note}>
                    <strong>Note to learners</strong>
                    <p>{note}</p>
                  </div>
                ))}
                {access.requiresApproval && (
                  <Button
                    disabled={access.approval?.status === "pending"}
                    onClick={requestSelectedApproval}
                  >
                    {access.approval?.status === "pending" ? "Requested" : "Request approval"}
                  </Button>
                )}
                <div className="feature-actions">
                  <Button
                    variant="outline"
                    disabled={index === 0}
                    onClick={() => setSelected(index - 1)}
                  >
                    <ArrowLeft size={15} /> Previous unlocked lesson
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <img
                  className="lesson-image"
                  src={course.image}
                  alt={`Sample ${course.category.toLowerCase()} learning scene`}
                />
                <span className="eyebrow">READING LESSON · {lesson.time} · SAMPLE</span>
                <h2>{lesson.title}</h2>
                <p>{course.description}</p>
                <h3>Look closely. Start locally.</h3>
                <p>
                  For this sample lesson, connect “{lesson.title.toLowerCase()}” with a situation
                  you know. Describe your starting point, the resources available and one change you
                  could explore.
                </p>
                <h3>Bring the idea into practice</h3>
                <ul>
                  {course.skills.slice(0, 3).map((skill) => (
                    <li key={skill}>{skill}</li>
                  ))}
                </ul>
                <div className="lesson-reflection">
                  <h3>Your field note</h3>
                  <p>What is one small step you would try, and what would you observe?</p>
                  <textarea
                    aria-label="Lesson field note"
                    rows={4}
                    placeholder="My next step…"
                    value={notes[noteKey] ?? ""}
                    onChange={(event) => setNotes({ ...notes, [noteKey]: event.target.value })}
                  />
                  <small className="feature-note">Sample note · Not saved</small>
                </div>
                <div className="feature-actions">
                  <Button
                    variant="outline"
                    disabled={index === 0}
                    onClick={() => setSelected(index - 1)}
                  >
                    <ArrowLeft size={15} /> Previous
                  </Button>
                  <Button
                    disabled={!done && index !== progress.completed}
                    onClick={() => {
                      if (!done) completeLesson(slug, index);
                      if (index < lessons.length - 1) setSelected(index + 1);
                    }}
                  >
                    {done ? "Next lesson" : "Complete lesson"}
                    <ArrowRight size={15} />
                  </Button>
                </div>
                {progress.percent === 100 && (
                  <div className="feature-actions">
                    <CheckCircle2 className="text-primary" />
                    <span>All sample lessons complete.</span>
                    <Button asChild>
                      <Link to="/certificates">View certificate</Link>
                    </Button>
                  </div>
                )}
              </>
            )}
          </article>
          <aside className="lesson-sidebar">
            <BookOpen className="text-primary" />
            <h2>Your course path</h2>
            <p className="feature-note">{progress.percent}% complete</p>
            <Progress value={progress.percent} aria-label="Course completion" />
            {course.curriculum.map((module, moduleIndex) => (
              <div key={module.title}>
                <h3>
                  {String(moduleIndex + 1).padStart(2, "0")} · {module.title}
                </h3>
                {module.lessons.map((item) => {
                  const lessonIndex = lessons.findIndex(
                    (entry) => entry.title === item.title && entry.moduleIndex === moduleIndex,
                  );
                  const itemAccess = accessFor(lessonIndex);
                  const locked = itemAccess?.locked ?? false;
                  return (
                    <Button
                      className="lesson-choice"
                      variant={index === lessonIndex ? "secondary" : "ghost"}
                      aria-pressed={index === lessonIndex}
                      aria-label={locked ? `${item.title}, locked` : item.title}
                      disabled={locked}
                      key={item.title}
                      onClick={() => setSelected(lessonIndex)}
                    >
                      {locked ? (
                        <LockKeyhole size={14} />
                      ) : lessonIndex < progress.completed ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <Circle size={14} />
                      )}{" "}
                      {item.title}
                    </Button>
                  );
                })}
              </div>
            ))}
          </aside>
        </div>
      </section>
    </PageFrame>
  );
}
