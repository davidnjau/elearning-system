import { courses } from "@/lib/academy-data";

export type Enrollment = { slug: string; completedLessons: number };
export type SamplePaymentStatus = "confirmed" | "failed" | "cancelled";

export function applySampleCheckout(
  enrollments: Enrollment[],
  slug: string,
  status: SamplePaymentStatus,
) {
  if (
    status !== "confirmed" ||
    !courses.some((course) => course.slug === slug) ||
    enrollments.some((item) => item.slug === slug)
  )
    return enrollments;
  return [...enrollments, { slug, completedLessons: 0 }];
}
export type LearningGoal = {
  id: string;
  title: string;
  courseSlug: string;
  due: string;
  complete: boolean;
};
export type SampleLearner = {
  id: string;
  name: string;
  initials: string;
  focus: string;
  enrollments: Enrollment[];
  goals: LearningGoal[];
};

export const sampleLearners: SampleLearner[] = [
  {
    id: "amina",
    name: "John Mungai",
    initials: "JM",
    focus: "Agriculture & community resilience",
    enrollments: [
      { slug: "climate-smart-farming", completedLessons: 7 },
      { slug: "small-business-finance", completedLessons: 2 },
      { slug: "community-composting", completedLessons: 9 },
    ],
    goals: [
      {
        id: "soil",
        title: "Finish my soil action plan",
        courseSlug: "climate-smart-farming",
        due: "Next learning session",
        complete: false,
      },
      {
        id: "cash",
        title: "Map this month's business costs",
        courseSlug: "small-business-finance",
        due: "This week",
        complete: false,
      },
      {
        id: "compost",
        title: "Share my compost pilot checklist",
        courseSlug: "community-composting",
        due: "This week",
        complete: true,
      },
    ],
  },
  {
    id: "kwame",
    name: "David Njau",
    initials: "DN",
    focus: "Small business & sustainability",
    enrollments: [
      { slug: "marketing-with-your-phone", completedLessons: 4 },
      { slug: "community-recycling", completedLessons: 0 },
    ],
    goals: [
      {
        id: "content",
        title: "Create my one-week content plan",
        courseSlug: "marketing-with-your-phone",
        due: "Next learning session",
        complete: false,
      },
      {
        id: "partners",
        title: "Identify three local recycling partners",
        courseSlug: "community-recycling",
        due: "This week",
        complete: false,
      },
    ],
  },
];

export function enrollmentProgress(enrollment: Enrollment) {
  const course = courses.find((item) => item.slug === enrollment.slug);
  if (!course) return null;
  const lessons = course.curriculum.flatMap((module) => module.lessons);
  const completed = Math.max(0, Math.min(enrollment.completedLessons, lessons.length));
  return {
    course,
    total: lessons.length,
    completed,
    percent: lessons.length ? Math.round((completed / lessons.length) * 100) : 0,
    nextLesson: lessons[completed],
  };
}

export function toggleLearningGoal(goals: LearningGoal[], id: string) {
  return goals.map((goal) => (goal.id === id ? { ...goal, complete: !goal.complete } : goal));
}

export function completeNextLesson(enrollments: Enrollment[], slug: string, index: number) {
  const existing = enrollments.find((item) => item.slug === slug) ?? { slug, completedLessons: 0 };
  const progress = enrollmentProgress(existing);
  if (!progress || index !== progress.completed || progress.completed >= progress.total)
    return enrollments;
  const updated = { slug, completedLessons: progress.completed + 1 };
  return enrollments.some((item) => item.slug === slug)
    ? enrollments.map((item) => (item.slug === slug ? updated : item))
    : [...enrollments, updated];
}
