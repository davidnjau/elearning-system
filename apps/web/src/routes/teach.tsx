import type { CourseStatus } from "@centop/contracts";
import {
  Button,
  Dialog,
  DialogContent,
  FeatureHeading,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@centop/ui";
import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Eye } from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";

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
    description: "",
    categorySlug: "agriculture",
    format: "SELF_PACED",
    priceKsh: 0,
    certificateMode: "AUTO",
    certificateMinScorePct: null,
    thumbnailUrl: null,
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
  const [editingStatus, setEditingStatus] = useState<CourseStatus | null>(null);
  const [course, setCourse] = useState<CourseFormValues>(emptyCourseForm());
  const [modules, setModules] = useState<BuilderModule[]>([createDefaultModule()]);
  const [previewOpen, setPreviewOpen] = useState(false);

  const canSave =
    course.title.trim().length > 0 &&
    course.description.trim().length > 0 &&
    isCurriculumSaveable(modules);
  const isSaving = createDraft.isPending || updateDraft.isPending;

  // Autosave skips its first run after a programmatic state load (editing an
  // existing draft, or just having created one) — otherwise loading a draft
  // would immediately re-save it right back, a no-op PUT on every open.
  const skipNextAutosave = useRef(false);
  const autosaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (skipNextAutosave.current) {
      skipNextAutosave.current = false;
      return;
    }
    if (!editingId || !canSave) return;

    clearTimeout(autosaveTimer.current);
    autosaveTimer.current = setTimeout(() => {
      updateDraft.mutate({ id: editingId, course, modules: toStudioModules(modules) });
    }, 800);

    return () => {
      clearTimeout(autosaveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally excludes updateDraft/canSave, which change identity/value every render without representing a new edit
  }, [editingId, course, modules]);

  function resetForm() {
    skipNextAutosave.current = true;
    setEditingId(null);
    setEditingStatus(null);
    setCourse(emptyCourseForm());
    setModules([createDefaultModule()]);
  }

  function handleCreate() {
    if (!canSave) return;
    createDraft.mutate(
      { ...course, modules: toStudioModules(modules) },
      {
        onSuccess: (created) => {
          skipNextAutosave.current = true;
          setEditingId(created.id);
          setEditingStatus("DRAFT");
        },
      },
    );
  }

  async function handleEdit(id: string) {
    const draft = await queryClient.query(studioCourseQueryOptions(id));
    if (!draft) return;
    skipNextAutosave.current = true;
    setEditingId(draft.id);
    setEditingStatus(draft.status);
    setCourse({
      title: draft.title,
      description: draft.description,
      categorySlug: draft.category.slug,
      format: draft.format,
      priceKsh: draft.priceKsh,
      certificateMode: draft.certificateMode,
      certificateMinScorePct: draft.certificateMinScorePct,
      thumbnailUrl: draft.thumbnailUrl,
    });
    setModules(fromStudioCourse(draft));
  }

  return (
    <section className="learner-dashboard wrap instructor-studio">
      <StudioSteps instructorName={instructorName} />
      <div className="dashboard-layout studio-layout">
        <section aria-label="Course builder" className="builder-shell">
          <div className="studio-topbar">
            <input
              className="studio-title-input"
              aria-label="Course title"
              value={course.title}
              onChange={(event) => {
                setCourse((prev) => ({ ...prev, title: event.target.value }));
              }}
              placeholder="e.g. Climate-Smart Farming for a Changing Season"
            />
            <span className="studio-status-pill">
              {!editingId ? "New" : editingStatus === "PUBLISHED" ? "Published" : "Draft"}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setPreviewOpen(true);
              }}
            >
              <Eye size={14} /> Preview as Learner
            </Button>
            {editingId ? (
              <span className="studio-autosave-indicator">
                {isSaving
                  ? "Saving…"
                  : editingStatus === "PUBLISHED"
                    ? "Saved — live for learners now"
                    : "Saved in this browser"}
              </span>
            ) : (
              <Button disabled={!canSave || isSaving} onClick={handleCreate}>
                {isSaving ? "Saving…" : "Save draft course"}
              </Button>
            )}
          </div>
          {editingId && (
            <div className="studio-topbar-secondary">
              <Button variant="ghost" size="sm" onClick={resetForm}>
                Start a new course instead
              </Button>
            </div>
          )}

          <Tabs defaultValue="curriculum" className="studio-tabs-root">
            <TabsList className="studio-tabs">
              <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
              <TabsTrigger value="settings">Settings &amp; Certificate</TabsTrigger>
              <TabsTrigger value="approvals">Approvals</TabsTrigger>
            </TabsList>

            <TabsContent value="curriculum" className="studio-tab-content">
              <div key={editingId ?? "new"}>
                <CurriculumEditor modules={modules} onChange={setModules} />
              </div>
            </TabsContent>

            <TabsContent value="settings" className="studio-tab-content">
              <CourseForm
                key={editingId ?? "new"}
                values={course}
                onChange={(patch) => {
                  setCourse((prev) => ({ ...prev, ...patch }));
                }}
              />
            </TabsContent>

            <TabsContent value="approvals" className="studio-tab-content">
              <Suspense fallback={<p className="feature-note">Loading approvals…</p>}>
                <ApprovalsTab />
              </Suspense>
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

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="learner-preview-dialog">
          <LearnerPreviewTab key={editingId ?? "new"} modules={modules} />
        </DialogContent>
      </Dialog>
    </section>
  );
}
