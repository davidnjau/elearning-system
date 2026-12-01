import { emptyUnlockRule, type UnlockRule } from "@/lib/course-builder";

export type ApprovalStatus = "pending" | "approved" | "rejected";
export type ApprovalRequest = {
  id: string;
  learnerId: string;
  learnerName: string;
  courseSlug: string;
  courseTitle: string;
  itemId: string;
  itemTitle: string;
  requestedAt: string;
  status: ApprovalStatus;
  note?: string;
};

export const initialApprovalRequests: ApprovalRequest[] = [
  {
    id: "sample-approval-john-farming",
    learnerId: "amina",
    learnerName: "John Mungai",
    courseSlug: "climate-smart-farming",
    courseTitle: "Climate-Smart Farming for a Changing Season",
    itemId: "climate-smart-farming-lesson-7",
    itemTitle: "Water-smart choices",
    requestedAt: "12 minutes ago",
    status: "pending",
  },
  {
    id: "sample-approval-david-recycling",
    learnerId: "kwame",
    learnerName: "David Njau",
    courseSlug: "community-recycling",
    courseTitle: "Start a Community Recycling Initiative",
    itemId: "community-recycling-lesson-0",
    itemTitle: "See the system",
    requestedAt: "1 hour ago",
    status: "pending",
  },
];

function sampleRule(overrides: Partial<UnlockRule>): UnlockRule {
  return { ...emptyUnlockRule(), ...overrides };
}

const sampleLessonRules: Record<string, Record<number, UnlockRule>> = {
  "climate-smart-farming": {
    7: sampleRule({
      instructorApproval: true,
      note: "Tell your instructor how you plan to use this lesson on your farm.",
    }),
    8: sampleRule({
      requireQuiz: true,
      quizLessonId: "climate-smart-farming-lesson-5",
      minimumScore: 70,
    }),
  },
  "marketing-with-your-phone": {
    4: sampleRule({
      instructorApproval: true,
      note: "Your instructor will check that your content plan is ready for this step.",
    }),
  },
  "community-recycling": {
    0: sampleRule({ instructorApproval: true }),
  },
};

const sampleModuleRules: Record<string, Record<number, UnlockRule>> = {};
const sampleQuizTitles: Record<string, string> = {
  "climate-smart-farming-lesson-5": "A soil action plan",
};

export function sampleLessonItemId(courseSlug: string, lessonIndex: number) {
  return `${courseSlug}-lesson-${lessonIndex}`;
}

export function quizScoreKey(learnerId: string, courseSlug: string, quizLessonId: string) {
  return `${learnerId}:${courseSlug}:${quizLessonId}`;
}

type AccessInput = {
  courseSlug: string;
  moduleIndex: number;
  lessonIndex: number;
  lessonTitle: string;
  learnerId: string;
  completedLessons: number;
  approvalRequests: ApprovalRequest[];
  quizScores?: Record<string, number>;
};

export function getLessonAccess(input: AccessInput) {
  const lessonId = sampleLessonItemId(input.courseSlug, input.lessonIndex);
  const rules = [
    {
      rule: sampleModuleRules[input.courseSlug]?.[input.moduleIndex],
      itemId: `${input.courseSlug}-module-${input.moduleIndex}`,
      itemTitle: `Module ${input.moduleIndex + 1}`,
    },
    {
      rule: sampleLessonRules[input.courseSlug]?.[input.lessonIndex],
      itemId: lessonId,
      itemTitle: input.lessonTitle,
    },
  ].filter((entry): entry is { rule: UnlockRule; itemId: string; itemTitle: string } =>
    Boolean(entry.rule),
  );

  const reasons: string[] = [];
  const notes: string[] = [];
  let requiresApproval = false;
  let approval: ApprovalRequest | undefined;
  let approvalItemId: string | undefined;
  let approvalItemTitle: string | undefined;

  for (const { rule, itemId, itemTitle } of rules) {
    if (rule.previousComplete && input.lessonIndex > input.completedLessons)
      reasons.push("Complete the previous step to unlock.");
    if (rule.requireQuiz && rule.quizLessonId) {
      const score =
        input.quizScores?.[quizScoreKey(input.learnerId, input.courseSlug, rule.quizLessonId)] ?? 0;
      if (score < rule.minimumScore) {
        reasons.push(
          `Pass “${sampleQuizTitles[rule.quizLessonId] ?? "the required quiz"}” with ${rule.minimumScore}% to unlock.`,
        );
      }
    }
    if (rule.instructorApproval) {
      const request = input.approvalRequests.find(
        (item) =>
          item.learnerId === input.learnerId &&
          item.courseSlug === input.courseSlug &&
          item.itemId === itemId,
      );
      if (request?.status !== "approved") {
        requiresApproval = true;
        approval = request;
        approvalItemId = itemId;
        approvalItemTitle = itemTitle;
        if (request?.status === "pending") reasons.push("Waiting for instructor approval.");
        else if (request?.status === "rejected")
          reasons.push(
            `Approval was rejected${request.note ? `: ${request.note}` : "."} You can request it again.`,
          );
        else reasons.push("Instructor approval is required to unlock.");
      }
    }
    if (rule.note.trim()) notes.push(rule.note.trim());
  }

  return {
    locked: reasons.length > 0,
    reasons,
    notes,
    requiresApproval,
    approval,
    approvalItemId,
    approvalItemTitle,
  };
}

export function getSampleQuizTitle(
  courseSlug: string,
  quizLessonId: string,
  lessonTitles: string[],
) {
  const prefix = `${courseSlug}-lesson-`;
  if (!quizLessonId.startsWith(prefix)) return "Selected quiz";
  const index = Number(quizLessonId.slice(prefix.length));
  return lessonTitles[index] ?? "Selected quiz";
}
