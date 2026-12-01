import { courses, instructors } from "@/lib/academy-data";
import { enrollmentProgress, sampleLearners, type SampleLearner } from "@/lib/learner-data";

export const instructorSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/^sample /, "")
    .replaceAll(" ", "-");
export function getInstructor(slug: string) {
  return instructors.find((item) => instructorSlug(item.name) === slug);
}
export type SampleCertificate = {
  id: string;
  learnerName: string;
  courseSlug: string;
  courseTitle: string;
};
export function learnerCertificates(learner: SampleLearner): SampleCertificate[] {
  return learner.enrollments.flatMap((enrollment) => {
    const progress = enrollmentProgress(enrollment);
    return progress?.percent === 100
      ? [
          {
            id: `SAMPLE-${learner.id}-${enrollment.slug}`,
            learnerName: learner.name,
            courseSlug: enrollment.slug,
            courseTitle: progress.course.title,
          },
        ]
      : [];
  });
}
export function findSampleCertificate(id: string, learner: SampleLearner | null) {
  return [
    ...sampleLearners.flatMap(learnerCertificates),
    ...(learner ? learnerCertificates(learner) : []),
  ].find((item) => item.id === id);
}
export const communityTopics = ["All topics", "Agriculture", "Sustainability", "Business skills"];
export type Discussion = {
  id: string;
  author: string;
  category: string;
  title: string;
  body: string;
  replies: { author: string; body: string }[];
};
export const sampleDiscussions: Discussion[] = [
  {
    id: "soil",
    author: "Sample John Mungai",
    category: "Agriculture",
    title: "What are you noticing in your soil this season?",
    body: "Our learning group is comparing a covered plot with an uncovered one. What observations would you include in a simple field journal?",
    replies: [
      {
        author: "Sample Nuru",
        body: "Start with moisture, ground cover and visible soil life. Note the date and conditions so you can compare changes.",
      },
    ],
  },
  {
    id: "compost",
    author: "Sample Zola",
    category: "Sustainability",
    title: "Starting a compost pilot with neighbours",
    body: "I am drafting a shared checklist for a small pilot. How would you divide weekly responsibilities?",
    replies: [],
  },
  {
    id: "finance",
    author: "Sample David Njau",
    category: "Business skills",
    title: "A cash-flow habit that actually sticks",
    body: "Setting aside a few minutes every Friday helped me keep a clearer view of costs. What routines work for your sample business plan?",
    replies: [],
  },
];
export function instructorCourses(name: string) {
  return courses.filter((course) => course.instructor === name);
}
