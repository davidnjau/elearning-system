import { Button, FeatureHeading, Tabs, TabsContent, TabsList, TabsTrigger } from "@centop/ui";
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Suspense, useState } from "react";

import { AppPageFrame } from "../components/app-page-frame.js";
import { ApprovalsTab } from "../features/studio/builder/approvals-tab.js";
import { CurriculumEditor } from "../features/studio/builder/curriculum-editor.js";
import { LearnerPreviewTab } from "../features/studio/builder/learner-preview-tab.js";
import {
  createDefaultModule,
  fromStudioCourse,
  isCurriculumSaveable,
  toStudioModules,
  type BuilderModule,
} from "../features/studio/builder-state.js";
import { CourseForm, type CourseFormValues } from "../features/studio/components/course-form.js";
import { DraftsPanel } from "../features/studio/components/drafts-panel.js";
import { StudioSteps } from "../features/studio/components/studio-steps.js";
import {
  studioCourseQueryOptions,
  studioCoursesQueryOptions,
  useCreateDraft,
  useDiscardDraft,
  usePublishDraft,
  useStudioCourses,
  useUpdateDraft,
} from "../features/studio/hooks/use-studio-courses.js";

export const Route = createFileRoute("/teach")({
  beforeLoad: ({ context, location }) => {
    // notFound()/redirect() return plain options objects by design, not Errors — TanStack Router's own API.
    // eslint-disable-next-line @typescript-eslint/only-throw-error
    if (!context.user) throw redirect({ to: "/sign-in", search: { redirect: location.href } });
  },
  loader: ({ context }) => {
    if (context.user?.roles.includes("INSTRUCTOR")) {
      return context.queryClient.query(studioCoursesQueryOptions);
    }
    return undefined;
  },
  head: () => ({
    meta: [{ title: "Instructor studio · CENTOP ACADEMY" }],
  }),
  component: TeachPage,
});

function emptyCourseForm(): CourseFormValues {
  return {
    title: "",
    categorySlug: "agriculture",
    format: "SELF_PACED",
    priceKsh: 0,
    certificateMode: "AUTO",
    certificateMinScorePct: null,
  };
}

function TeachPage() {
  const { user } = Route.useRouteContext();
  if (!user) return null;

  if (!user.roles.includes("INSTRUCTOR")) {
    return (
      <AppPageFrame>
        <section className="academy-feature wrap">
          <FeatureHeading
            title="Instructors only."
            copy="This page is for instructor accounts. If you'd like to teach on CENTOP ACADEMY, get in touch with our team."
          />
        </section>
      </AppPageFrame>
    );
  }

  return (
    <AppPageFrame>
      <StudioEditor instructorName={user.name} />
    </AppPageFrame>
  );
}

function StudioEditor({ instructorName }: { instructorName: string }) {
  const queryClient = useQueryClient();
  const { data: courses } = useStudioCourses();
  const createDraft = useCreateDraft();
  const updateDraft = useUpdateDraft();
  const publishDraft = usePublishDraft();
  const discardDraft = useDiscardDraft();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [course, setCourse] = useState<CourseFormValues>(emptyCourseForm());
  const [modules, setModules] = useState<BuilderModule[]>([createDefaultModule()]);

  const canSave = course.title.trim().length > 0 && isCurriculumSaveable(modules);
  const isSaving = createDraft.isPending || updateDraft.isPending;

  function resetForm() {
    setEditingId(null);
    setCourse(emptyCourseForm());
    setModules([createDefaultModule()]);
  }

  function handleSave() {
    if (!canSave) return;
    const studioModules = toStudioModules(modules);

    if (editingId) {
      updateDraft.mutate(
        { id: editingId, course, modules: studioModules },
        { onSuccess: resetForm },
      );
    } else {
      createDraft.mutate({ ...course, modules: studioModules }, { onSuccess: resetForm });
    }
  }

  async function handleEdit(id: string) {
    const draft = await queryClient.query(studioCourseQueryOptions(id));
    if (!draft) return;
    setEditingId(draft.id);
    setCourse({
      title: draft.title,
      categorySlug: draft.category.slug,
      format: draft.format,
      priceKsh: draft.priceKsh,
      certificateMode: draft.certificateMode,
      certificateMinScorePct: draft.certificateMinScorePct,
    });
    setModules(fromStudioCourse(draft));
  }

  return (
    <section className="learner-dashboard wrap instructor-studio">
      <StudioSteps instructorName={instructorName} />
      <div className="dashboard-layout studio-layout">
        <section aria-label="Course builder" className="builder-shell">
          <div className="dashboard-section-title">
            <div>
              <span className="eyebrow">Course builder</span>
              <h2>{editingId ? "Edit draft." : "New course."}</h2>
            </div>
            {editingId && (
              <Button variant="ghost" size="sm" onClick={resetForm}>
                Start a new course instead
              </Button>
            )}
          </div>

          <Tabs defaultValue="build" className="studio-tabs-root">
            <TabsList className="studio-tabs">
              <TabsTrigger value="build">Build</TabsTrigger>
              <TabsTrigger value="approvals">Approvals</TabsTrigger>
              <TabsTrigger value="preview">Preview as learner</TabsTrigger>
            </TabsList>

            <TabsContent value="build" className="studio-tab-content">
              <div key={editingId ?? "new"}>
                <CourseForm
                  values={course}
                  onChange={(patch) => {
                    setCourse((prev) => ({ ...prev, ...patch }));
                  }}
                />
                <CurriculumEditor
                  modules={modules}
                  certificateMode={course.certificateMode}
                  onChange={setModules}
                />
                <div className="builder-bottom-actions">
                  <Button disabled={!canSave || isSaving} onClick={handleSave}>
                    {isSaving ? "Saving…" : "Save draft course"}
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="approvals" className="studio-tab-content">
              <Suspense fallback={<p className="feature-note">Loading approvals…</p>}>
                <ApprovalsTab />
              </Suspense>
            </TabsContent>

            <TabsContent value="preview" className="studio-tab-content">
              <LearnerPreviewTab key={editingId ?? "new"} modules={modules} />
            </TabsContent>
          </Tabs>
        </section>
        <DraftsPanel
          courses={courses}
          onEdit={(id) => {
            void handleEdit(id);
          }}
          onPublish={(id) => {
            publishDraft.mutate(id);
          }}
          onDiscard={(id) => {
            discardDraft.mutate(id, {
              onSuccess: () => {
                if (editingId === id) resetForm();
              },
            });
          }}
          publishingId={publishDraft.isPending ? publishDraft.variables : null}
          discardingId={discardDraft.isPending ? discardDraft.variables : null}
        />
      </div>
    </section>
  );
}
