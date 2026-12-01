import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, LogOut, Trash2, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageFrame, SampleBadge } from "@/components/academy-ui";
import { FeatureNav, featureHead } from "@/components/feature-ui";
import { CourseBuilder } from "@/components/course-builder";
import { ApprovalRequests } from "@/components/approval-requests";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { instructors } from "@/lib/academy-data";
import {
  createEmptyCourse,
  formatModuleLessonCount,
  freshId,
  type CourseDraft,
} from "@/lib/course-builder";
import { useSampleLearner } from "@/components/sample-learner";

export const Route = createFileRoute("/teach")({
  head: () =>
    featureHead(
      "Instructor studio",
      "Build sample courses with lessons, quizzes, unlock rules and learner approvals at CENTOP ACADEMY.",
    ),
  component: InstructorStudio,
});

const sampleInstructors = instructors.slice(0, 2);
const steps = [
  "Name your course, choose a format and set a price in KSh (0 = free)",
  "Add modules and lessons, then reorder or duplicate them as needed",
  "Choose lesson types, build quizzes and set any unlock rules",
  "Save the draft for this visit and review sample approval requests",
];

function InstructorStudio() {
  const [who, setWho] = useState<(typeof instructors)[number] | null>(null);
  const [drafts, setDrafts] = useState<CourseDraft[]>([]);
  const [form, setForm] = useState<CourseDraft>(() => createEmptyCourse());
  const { approvalRequests } = useSampleLearner();
  const pendingApprovals = approvalRequests.filter(
    (request) => request.status === "pending",
  ).length;

  if (!who)
    return (
      <PageFrame>
        <FeatureNav />
        <section className="sample-login-page wrap">
          <span className="learner-avatar">
            <UserRound size={24} />
          </span>
          <SampleBadge />
          <h1>Instructor studio.</h1>
          <p>Choose a sample instructor to build courses.</p>
          <div className="sample-login-choices">
            {sampleInstructors.map((profile) => (
              <Button
                variant="outline"
                className="sample-login-choice"
                key={profile.name}
                onClick={() => setWho(profile)}
              >
                <span className="learner-avatar">{profile.initials}</span>
                <span>
                  <strong>Continue as {profile.name}</strong>
                  <small>{profile.role}</small>
                </span>
                <ArrowRight size={17} />
              </Button>
            ))}
          </div>
          <p className="sample-login-note">
            Sample profiles only · Courses you add are discarded when you leave
          </p>
        </section>
      </PageFrame>
    );

  function save() {
    if (!form.title.trim()) return;
    setDrafts([{ ...form, id: freshId("draft") }, ...drafts]);
    setForm(createEmptyCourse());
  }

  return (
    <PageFrame>
      <FeatureNav />
      <section className="learner-dashboard wrap instructor-studio">
        <div className="dashboard-topline">
          <SampleBadge />
          <span>Sample instructor · Nothing is saved</span>
        </div>
        <div className="dashboard-title-row">
          <div>
            <span className="eyebrow">Instructor studio</span>
            <h1>Welcome, {who.name}.</h1>
            <p>Build a course, set unlock rules and review learner approvals.</p>
          </div>
          <span className="learner-avatar">{who.initials}</span>
        </div>
        <ol className="studio-steps">
          {steps.map((step, index) => (
            <li key={step}>
              <strong>Step {index + 1}</strong>
              {step}
            </li>
          ))}
        </ol>
        <div className="dashboard-layout studio-layout">
          <section aria-label="New course" className="builder-shell">
            <div className="dashboard-section-title">
              <div>
                <span className="eyebrow">Course builder</span>
                <h2>New course.</h2>
              </div>
              <Button onClick={save} disabled={!form.title.trim()}>
                Save draft course
              </Button>
            </div>
            <CourseBuilder draft={form} onChange={setForm} />
            {form.modules.length === 0 && (
              <div className="builder-empty">
                <BookOpen size={22} />
                <p>No modules yet. Use “Add module” to start building the course.</p>
              </div>
            )}
          </section>
          <aside className="dashboard-goals studio-sidebar">
            <Tabs defaultValue="drafts">
              <TabsList className="studio-tabs" aria-label="Instructor studio panels">
                <TabsTrigger value="drafts">Your drafts</TabsTrigger>
                <TabsTrigger value="approvals">
                  Approvals
                  {pendingApprovals > 0 && (
                    <span className="approval-count" aria-label={`${pendingApprovals} pending`}>
                      {pendingApprovals}
                    </span>
                  )}
                </TabsTrigger>
              </TabsList>
              <TabsContent value="drafts" className="studio-tab-content">
                <h2>
                  {drafts.length} course{drafts.length === 1 ? "" : "s"} added.
                </h2>
                <p>These disappear when you switch instructor or refresh.</p>
                <div className="dashboard-goal-list">
                  {drafts.map((draft) => {
                    const lessonCount = draft.modules.reduce(
                      (total, module) => total + module.lessons.length,
                      0,
                    );
                    return (
                      <div className="dashboard-goal" key={draft.id}>
                        <BookOpen size={18} />
                        <div className="studio-draft-copy">
                          <label>{draft.title}</label>
                          <small>
                            {draft.category} · {draft.format} ·{" "}
                            {draft.price ? `KSh ${draft.price.toLocaleString()}` : "Free"}
                          </small>
                          <span className="dashboard-goal-due">
                            {formatModuleLessonCount(draft.modules.length, lessonCount)}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Discard ${draft.title}`}
                          onClick={() => setDrafts(drafts.filter((item) => item.id !== draft.id))}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </TabsContent>
              <TabsContent value="approvals" className="studio-tab-content">
                <ApprovalRequests />
                <Button variant="outline" size="sm" asChild>
                  <Link to="/learn/$slug" params={{ slug: "climate-smart-farming" }}>
                    Open learner view <ArrowRight size={14} />
                  </Link>
                </Button>
              </TabsContent>
            </Tabs>
            <Button
              variant="ghost"
              size="sm"
              className="studio-switch"
              onClick={() => {
                setWho(null);
                setDrafts([]);
              }}
            >
              <LogOut size={14} /> Switch sample instructor
            </Button>
          </aside>
        </div>
      </section>
    </PageFrame>
  );
}
