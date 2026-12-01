import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  LogOut,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { PageFrame, SampleBadge } from "@/components/academy-ui";
import { SampleLoginChoices, useSampleLearner } from "@/components/sample-learner";
import { courses } from "@/lib/academy-data";
import { enrollmentProgress } from "@/lib/learner-data";
import { FeatureNav } from "@/components/feature-ui";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My learning · CENTOP ACADEMY" },
      {
        name: "description",
        content:
          "Explore your sample learner dashboard, enrolled courses, learning progress, and upcoming goals at CENTOP ACADEMY.",
      },
      { property: "og:title", content: "My learning · CENTOP ACADEMY" },
      {
        property: "og:description",
        content: "Your next step in agriculture, sustainability, and business learning.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LearnerDashboard,
});

function LearnerDashboard() {
  const { learner, signOut, toggleGoal } = useSampleLearner();
  const [tab, setTab] = useState<"all" | "active" | "completed">("all");
  if (!learner)
    return (
      <PageFrame>
        <FeatureNav />
        <section className="sample-login-page wrap">
          <span className="learner-avatar">
            <UserRound size={24} />
          </span>
          <SampleBadge />
          <h1>Your learning, in one place.</h1>
          <p>Choose a sample learner to visit their dashboard.</p>
          <SampleLoginChoices />
          <p className="sample-login-note">
            Sample profiles only · No password, account, or saved data
          </p>
        </section>
      </PageFrame>
    );
  const enrolled = learner.enrollments.map(enrollmentProgress).filter((item) => item !== null);
  const visible = enrolled.filter(
    (item) => tab === "all" || (tab === "completed" ? item.percent === 100 : item.percent < 100),
  );
  const completedLessons = enrolled.reduce((total, item) => total + item.completed, 0);
  const pendingGoals = learner.goals.filter((goal) => !goal.complete).length;
  return (
    <PageFrame>
      <FeatureNav />
      <section className="learner-dashboard wrap">
        <div className="dashboard-topline">
          <SampleBadge />
          <span>Sample learner · Changes aren't saved</span>
        </div>
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">My learning</span>
            <h1>Welcome back, {learner.name}.</h1>
            <p>A little progress today. A bigger possibility tomorrow.</p>
          </div>
          <span className={`learner-avatar learner-avatar-${learner.id}`}>{learner.initials}</span>
        </div>
        <div className="dashboard-stats" aria-label="Learning overview">
          <div className="dashboard-stat">
            <BookOpen size={22} />
            <div>
              <strong>{enrolled.length}</strong>
              <span>Enrolled courses</span>
            </div>
          </div>
          <div className="dashboard-stat">
            <CheckCircle2 size={22} />
            <div>
              <strong>{completedLessons}</strong>
              <span>Lessons completed</span>
            </div>
          </div>
          <div className="dashboard-stat">
            <Target size={22} />
            <div>
              <strong>{pendingGoals}</strong>
              <span>Upcoming goals</span>
            </div>
          </div>
        </div>
        <div className="dashboard-layout">
          <section aria-label="Enrolled courses">
            <div className="dashboard-section-title">
              <h2>Your learning paths.</h2>
              <div className="dashboard-tabs" aria-label="Filter enrolled courses">
                {(
                  [
                    { value: "all", label: "All" },
                    { value: "active", label: "In progress" },
                    { value: "completed", label: "Completed" },
                  ] as const
                ).map((item) => (
                  <Button
                    size="sm"
                    variant={tab === item.value ? "secondary" : "ghost"}
                    key={item.value}
                    aria-pressed={tab === item.value}
                    onClick={() => setTab(item.value)}
                  >
                    {item.label}
                  </Button>
                ))}
              </div>
            </div>
            <div className="dashboard-course-list">
              {visible.map((item) => (
                <article className="dashboard-course" key={item.course.slug}>
                  <img
                    src={item.course.image}
                    alt={`Sample ${item.course.category.toLowerCase()} learning activity`}
                    width={340}
                    height={450}
                  />
                  <div className="dashboard-course-body">
                    <span className="dashboard-course-category">
                      {item.course.category} · {item.course.format}
                    </span>
                    <h3>
                      <Link to="/courses/$slug" params={{ slug: item.course.slug }}>
                        {item.course.title}
                      </Link>
                    </h3>
                    <div className="dashboard-progress-label">
                      <span>
                        {item.completed} of {item.total} sample lessons
                      </span>
                      <strong>{item.percent}% complete</strong>
                    </div>
                    <Progress
                      value={item.percent}
                      aria-label={`${item.course.title} progress: ${item.percent}%`}
                    />
                    <div className="dashboard-course-footer">
                      <p>
                        {item.nextLesson ? "Up next" : "Learning path complete"}
                        <strong>{item.nextLesson?.title ?? "All sample lessons completed"}</strong>
                      </p>
                      <Button variant="outline" size="sm" asChild>
                        <Link to="/learn/$slug" params={{ slug: item.course.slug }}>
                          {item.percent === 100 ? "Review lessons" : "Continue learning"}{" "}
                          <ArrowRight size={14} />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            {!visible.length && (
              <div className="dashboard-empty">
                <CheckCircle2 size={28} />
                <h3>No completed courses yet.</h3>
                <p>Every lesson is a step closer.</p>
              </div>
            )}
            <Button variant="ghost" className="mt-5" asChild>
              <Link to="/courses">
                Explore more courses <ArrowRight size={15} />
              </Link>
            </Button>
          </section>
          <aside className="dashboard-goals">
            <span className="eyebrow">One step at a time</span>
            <h2>Your next milestones.</h2>
            <p>
              {learner.goals.filter((goal) => goal.complete).length} of {learner.goals.length} goals
              complete
            </p>
            <div className="dashboard-goal-list">
              {learner.goals.map((goal) => (
                <div
                  className={`dashboard-goal ${goal.complete ? "is-complete" : ""}`}
                  key={goal.id}
                >
                  <Checkbox
                    id={`goal-${goal.id}`}
                    checked={goal.complete}
                    onCheckedChange={() => toggleGoal(goal.id)}
                    aria-label={goal.title}
                  />
                  <div>
                    <label htmlFor={`goal-${goal.id}`}>{goal.title}</label>
                    <small>
                      {courses.find((course) => course.slug === goal.courseSlug)?.title}
                    </small>
                    <span className="dashboard-goal-due">
                      {goal.complete ? <CheckCircle2 size={12} /> : <Clock3 size={12} />}
                      {goal.complete ? "Completed" : goal.due}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="dashboard-goal-note">
              <Sparkles size={17} />
              <span>Small steps count. Keep growing at your own pace.</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="mt-5"
              onClick={() => {
                signOut();
                setTab("all");
              }}
            >
              <LogOut size={14} /> Switch sample learner
            </Button>
          </aside>
        </div>
      </section>
    </PageFrame>
  );
}
