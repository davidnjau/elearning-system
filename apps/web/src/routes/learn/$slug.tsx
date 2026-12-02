import { Button } from "@centop/ui";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { AppPageFrame } from "../../components/app-page-frame.js";
import { LessonContent } from "../../features/learn/components/lesson-content.js";
import { LessonLocked } from "../../features/learn/components/lesson-locked.js";
import { LessonSidebar } from "../../features/learn/components/lesson-sidebar.js";
import {
  courseOutlineQueryOptions,
  useCourseOutline,
} from "../../features/learn/hooks/use-course-outline.js";
import {
  useCompleteLesson,
  useSaveLessonNote,
} from "../../features/learn/hooks/use-lesson-progress.js";

export const Route = createFileRoute("/learn/$slug")({
  // Signed-out visitors and signed-in non-enrollees can both land here: the
  // outline endpoint returns preview-only content for them (see
  // course-outline.service.ts), and LessonLocked/the preview banner below
  // handle the rest — no redirect needed.
  loader: ({ context, params }) =>
    context.queryClient.query({ ...courseOutlineQueryOptions(params.slug), staleTime: "static" }),
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `Learn: ${loaderData.courseTitle} · CENTOP ACADEMY` : "Learn" }],
  }),
  component: CoursePlayerPage,
});

function CoursePlayerPage() {
  const { slug } = Route.useParams();
  const { data: outline } = useCourseOutline(slug);
  const completeLesson = useCompleteLesson(slug);
  const saveNote = useSaveLessonNote();
  const noteDebounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const contentRef = useRef<HTMLDivElement>(null);

  const lessons = outline.modules.flatMap((courseModule) => courseModule.lessons);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    outline.nextLessonId ?? lessons[0]?.id ?? null,
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const index = lessons.findIndex((lesson) => lesson.id === selectedLessonId);
  const lesson = index >= 0 ? lessons[index] : lessons[0];

  // On narrow screens the content pane sits above the sidebar in the stacked
  // layout (see .player-layout's 850px breakpoint), so picking a lesson from
  // the sidebar below leaves the viewport scrolled to where it was clicked.
  useEffect(() => {
    contentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedLessonId]);

  if (!lesson) return null;

  function handleNoteChange(lessonId: string, note: string) {
    setNoteDrafts((prev) => ({ ...prev, [lessonId]: note }));
    clearTimeout(noteDebounceRef.current);
    noteDebounceRef.current = setTimeout(() => {
      saveNote.mutate({ lessonId, note });
    }, 800);
  }

  return (
    <AppPageFrame>
      <section className="academy-feature wrap">
        <div className="feature-actions">
          <Button variant="ghost" asChild>
            <Link to="/dashboard">
              <ArrowLeft size={15} /> My learning
            </Link>
          </Button>
        </div>
        <div className="player-layout">
          <div ref={contentRef}>
            {lesson.locked ? (
              <LessonLocked lesson={lesson} enrolled={outline.enrolled} courseSlug={slug} />
            ) : (
              <LessonContent
                lesson={lesson}
                isFirst={index <= 0}
                isLast={index === lessons.length - 1}
                isCompleting={completeLesson.isPending}
                enrolled={outline.enrolled}
                courseSlug={slug}
                note={noteDrafts[lesson.id] ?? lesson.note ?? ""}
                onNoteChange={(note) => {
                  handleNoteChange(lesson.id, note);
                }}
                onPrevious={() => {
                  const previous = lessons[index - 1];
                  if (previous) setSelectedLessonId(previous.id);
                }}
                onNext={() => {
                  const next = lessons[index + 1];
                  if (next) setSelectedLessonId(next.id);
                }}
                onComplete={() => {
                  completeLesson.mutate(lesson.id, {
                    onSuccess: () => {
                      const next = lessons[index + 1];
                      if (next) setSelectedLessonId(next.id);
                    },
                  });
                }}
              />
            )}
          </div>
          <LessonSidebar
            outline={outline}
            selectedLessonId={selectedLessonId}
            onSelect={setSelectedLessonId}
          />
        </div>
      </section>
    </AppPageFrame>
  );
}
