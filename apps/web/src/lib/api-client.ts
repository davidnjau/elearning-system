import type {
  AcceptInviteRequest,
  AccountSummary,
  AddCohortMemberRequest,
  AdminCourseListQuery,
  AdminCourseSummary,
  AdminDashboardResponse,
  AdminFinanceSummary,
  AdminInstructorDetail,
  AdminInstructorListQuery,
  AdminInstructorSummary,
  AdminLearnerDetail,
  AdminLearnerListQuery,
  AdminLearnerSummary,
  AdminPartnershipApplicationListQuery,
  AdminPaymentClaimListQuery,
  AdminPaymentClaimListResponse,
  ApprovalsInboxResponse,
  ApprovePartnershipApplicationRequest,
  AuthSessionResponse,
  CertificateStatusResponse,
  CohortMember,
  CohortMessage,
  CohortMessagePage,
  CohortMessagesQuery,
  CohortSummary,
  CourseCurriculum,
  CourseDetail,
  CourseListQuery,
  CourseListResponse,
  CourseOutline,
  CourseStatus,
  CreateBroadcastRequest,
  CreateCohortRequest,
  DashboardResponse,
  EnrollResponse,
  ForgotPasswordRequest,
  HealthResponse,
  HomeResponse,
  InstructorAccountSummary,
  InstructorAgreement,
  InstructorProfile,
  InstructorSummary,
  InvitePreview,
  InviteInstructorRequest,
  LoginRequest,
  MeResponse,
  MyInstructorAgreementResponse,
  NewsletterSubscribeResponse,
  NotificationPreferenceResponse,
  Partner,
  PartnerInput,
  PartnerListQuery,
  PartnershipApplication,
  PaymentInstructions,
  PlatformSettingsValue,
  PromoteInstructorRequest,
  RegisterRequest,
  RejectPartnershipApplicationRequest,
  ResetPasswordRequest,
  SendCohortMessageRequest,
  StartQuizAttemptResponse,
  StudioCourse,
  StudioCourseInput,
  StudioCreateCourseRequest,
  StudioLessonPatch,
  StudioModule,
  StudioModulePatch,
  StudioValidationIssue,
  SetWhatsAppLinkNumberRequest,
  SubmitPartnershipApplicationRequest,
  SubmitQuizAttemptResponse,
  UpdateCohortMemberRoleRequest,
  UpdateCohortRequest,
  UpdateNotificationPreferenceRequest,
  UpdatePlatformSettingsRequest,
  UpdateProfileRequest,
  UpdateUserDetailsRequest,
  WhatsAppBroadcast,
  WhatsAppLinkNumberValue,
  WhatsAppQr,
  WhatsAppSessionStatus,
} from "@centop/contracts";
import { createServerFn } from "@tanstack/react-start";

import { clearSessionCookie, getSessionToken, setSessionCookie } from "./session.js";

/**
 * All server fns below follow the same rule established by fetchHealth: only
 * `import type` from `@centop/contracts` in this file (never a value import)
 * because this file participates in TanStack Start's route/server-fn
 * code-splitting, and a value import of this workspace package from such a
 * file fails to resolve in a clean install. Response shapes are trusted as
 * typed (the API already validates/serializes via its own Zod DTOs); runtime
 * Zod re-validation, if ever needed, happens in the calling feature hook.
 */

function apiUrl(path: string): string {
  const base = process.env.API_URL ?? "http://localhost:3001";
  return `${base}/api/v1${path}`;
}

export const fetchPlatformSettings = createServerFn({ method: "GET" }).handler(
  async (): Promise<PlatformSettingsValue> => {
    const response = await fetch(apiUrl("/platform-settings"));
    if (!response.ok) {
      throw new Error(`Fetching platform settings failed with status ${String(response.status)}`);
    }
    return (await response.json()) as PlatformSettingsValue;
  },
);

export const updatePlatformSettings = createServerFn({ method: "POST" })
  .validator((input: UpdatePlatformSettingsRequest) => input)
  .handler(async ({ data }): Promise<PlatformSettingsValue> => {
    const response = await fetch(apiUrl("/admin/platform-settings"), {
      method: "PUT",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save platform settings");
    }
    return (await response.json()) as PlatformSettingsValue;
  });

export const fetchHealth = createServerFn({ method: "GET" }).handler(
  async (): Promise<HealthResponse> => {
    const response = await fetch(apiUrl("/health"));
    if (!response.ok) {
      throw new Error(`Health check failed with status ${String(response.status)}`);
    }
    return (await response.json()) as HealthResponse;
  },
);

export const fetchHome = createServerFn({ method: "GET" }).handler(
  async (): Promise<HomeResponse> => {
    const response = await fetch(apiUrl("/home"));
    if (!response.ok) {
      throw new Error(`Fetching home failed with status ${String(response.status)}`);
    }
    return (await response.json()) as HomeResponse;
  },
);

export const fetchCourses = createServerFn({ method: "GET" })
  .validator((input: CourseListQuery) => input)
  .handler(async ({ data }): Promise<CourseListResponse> => {
    const params = new URLSearchParams();
    // Object.entries(data)'s value type drops `| undefined` even though every field here
    // is optional — cast so the still-necessary runtime check below type-checks correctly.
    const entries = Object.entries(data) as [string, string | number | boolean | undefined][];
    for (const [key, value] of entries) {
      if (value !== undefined) params.set(key, String(value));
    }
    const response = await fetch(apiUrl(`/courses?${params.toString()}`));
    if (!response.ok) {
      throw new Error(`Fetching courses failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CourseListResponse;
  });

export const fetchCourseDetail = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<CourseDetail | null> => {
    const response = await fetch(apiUrl(`/courses/${encodeURIComponent(slug)}`));
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Fetching course "${slug}" failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CourseDetail;
  });

export const fetchCourseCurriculum = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<CourseCurriculum | null> => {
    const response = await fetch(apiUrl(`/courses/${encodeURIComponent(slug)}/curriculum`));
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(
        `Fetching curriculum for "${slug}" failed with status ${String(response.status)}`,
      );
    }
    return (await response.json()) as CourseCurriculum;
  });

export const fetchInstructors = createServerFn({ method: "GET" }).handler(
  async (): Promise<InstructorSummary[]> => {
    const response = await fetch(apiUrl("/instructors"));
    if (!response.ok) {
      throw new Error(`Fetching instructors failed with status ${String(response.status)}`);
    }
    return (await response.json()) as InstructorSummary[];
  },
);

export const fetchInstructorDetail = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<InstructorProfile | null> => {
    const response = await fetch(apiUrl(`/instructors/${encodeURIComponent(slug)}`));
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(
        `Fetching instructor "${slug}" failed with status ${String(response.status)}`,
      );
    }
    return (await response.json()) as InstructorProfile;
  });

export const uploadImage = createServerFn({ method: "POST" })
  .validator((formData: FormData) => formData)
  .handler(async ({ data: formData }): Promise<{ url: string }> => {
    const file = formData.get("file");
    if (!(file instanceof File)) throw new Error("No file provided");
    const apiFormData = new FormData();
    apiFormData.append("file", file, file.name);
    const response = await fetch(apiUrl("/uploads/image"), {
      method: "POST",
      headers: authHeader(),
      body: apiFormData,
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not upload the image");
    }
    return (await response.json()) as { url: string };
  });

export const subscribeToNewsletter = createServerFn({ method: "POST" })
  .validator((email: string) => email)
  .handler(async ({ data: email }): Promise<NewsletterSubscribeResponse> => {
    const response = await fetch(apiUrl("/newsletter"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) {
      throw new Error(`Newsletter subscribe failed with status ${String(response.status)}`);
    }
    return (await response.json()) as NewsletterSubscribeResponse;
  });

// ---------------------------------------------------------------------------
// Auth — the session cookie lives on this app's own origin (browser never
// talks to the API directly); these handlers read/write it directly via
// @tanstack/react-start/server and forward the raw token to the API as an
// Authorization: Bearer header. See lib/session.ts.
// ---------------------------------------------------------------------------

function authHeader(): Record<string, string> {
  const token = getSessionToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseErrorDetail(response: Response): Promise<string | undefined> {
  try {
    const body = (await response.json()) as { detail?: string };
    return body.detail;
  } catch {
    return undefined;
  }
}

export const registerUser = createServerFn({ method: "POST" })
  .validator((input: RegisterRequest) => input)
  .handler(async ({ data }): Promise<MeResponse> => {
    const response = await fetch(apiUrl("/auth/register"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not create your account");
    }
    const session = (await response.json()) as AuthSessionResponse;
    setSessionCookie(session.token);
    return session.user;
  });

export const loginUser = createServerFn({ method: "POST" })
  .validator((input: LoginRequest) => input)
  .handler(async ({ data }): Promise<MeResponse> => {
    const response = await fetch(apiUrl("/auth/login"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Invalid email or password");
    }
    const session = (await response.json()) as AuthSessionResponse;
    setSessionCookie(session.token);
    return session.user;
  });

export const forgotPassword = createServerFn({ method: "POST" })
  .validator((input: ForgotPasswordRequest) => input)
  .handler(async ({ data }): Promise<void> => {
    await fetch(apiUrl("/auth/forgot-password"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
  });

export const resetPassword = createServerFn({ method: "POST" })
  .validator((input: ResetPasswordRequest) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(apiUrl("/auth/reset-password"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(
        (await parseErrorDetail(response)) ?? "This reset link is invalid or has expired",
      );
    }
  });

export const logoutUser = createServerFn({ method: "POST" }).handler(async (): Promise<void> => {
  const headers = authHeader();
  clearSessionCookie();
  if (!headers.Authorization) return;
  await fetch(apiUrl("/auth/logout"), { method: "POST", headers });
});

export const fetchMe = createServerFn({ method: "GET" }).handler(
  async (): Promise<MeResponse | null> => {
    const headers = authHeader();
    if (!headers.Authorization) return null;

    const response = await fetch(apiUrl("/auth/me"), { headers });
    if (!response.ok) {
      if (response.status === 401) clearSessionCookie();
      return null;
    }
    return (await response.json()) as MeResponse;
  },
);

export const updateProfile = createServerFn({ method: "POST" })
  .validator((input: UpdateProfileRequest) => input)
  .handler(async ({ data }): Promise<MeResponse> => {
    const response = await fetch(apiUrl("/auth/me"), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update your profile");
    }
    return (await response.json()) as MeResponse;
  });

// ---------------------------------------------------------------------------
// Instructor studio (course builder) — all guarded, instructor-only on the API.
// ---------------------------------------------------------------------------

export const fetchStudioCourses = createServerFn({ method: "GET" }).handler(
  async (): Promise<StudioCourse[]> => {
    const response = await fetch(apiUrl("/studio/courses"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching drafts failed with status ${String(response.status)}`);
    }
    return (await response.json()) as StudioCourse[];
  },
);

export const fetchStudioCourse = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<StudioCourse | null> => {
    const response = await fetch(apiUrl(`/studio/courses/${encodeURIComponent(id)}`), {
      headers: authHeader(),
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Fetching draft "${id}" failed with status ${String(response.status)}`);
    }
    return (await response.json()) as StudioCourse;
  });

export const createStudioCourse = createServerFn({ method: "POST" })
  .validator((input: StudioCreateCourseRequest) => input)
  .handler(async ({ data }): Promise<StudioCourse> => {
    const response = await fetch(apiUrl("/studio/courses"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not create the course");
    }
    return (await response.json()) as StudioCourse;
  });

export const updateStudioCurriculum = createServerFn({ method: "POST" })
  .validator((input: { id: string; modules: StudioModule[] }) => input)
  .handler(async ({ data }): Promise<StudioCourse> => {
    const response = await fetch(
      apiUrl(`/studio/courses/${encodeURIComponent(data.id)}/curriculum`),
      {
        method: "PUT",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify({ modules: data.modules }),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save the curriculum");
    }
    return (await response.json()) as StudioCourse;
  });

export const updateStudioSettings = createServerFn({ method: "POST" })
  .validator((input: { id: string } & StudioCourseInput) => input)
  .handler(async ({ data }): Promise<StudioCourse> => {
    const { id, ...settings } = data;
    const response = await fetch(apiUrl(`/studio/courses/${encodeURIComponent(id)}/settings`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(settings),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save course settings");
    }
    return (await response.json()) as StudioCourse;
  });

export const publishStudioCourse = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<StudioCourse> => {
    const response = await fetch(apiUrl(`/studio/courses/${encodeURIComponent(id)}/publish`), {
      method: "POST",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not publish the course");
    }
    return (await response.json()) as StudioCourse;
  });

export const discardStudioCourse = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<void> => {
    const response = await fetch(apiUrl(`/studio/courses/${encodeURIComponent(id)}`), {
      method: "DELETE",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not discard the draft");
    }
  });

// ---------------------------------------------------------------------------
// Learner enrollment, course player progress, dashboard.
// ---------------------------------------------------------------------------

export const enrollInCourse = createServerFn({ method: "POST" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<EnrollResponse> => {
    const response = await fetch(apiUrl(`/courses/${encodeURIComponent(slug)}/enroll`), {
      method: "POST",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not enroll in this course");
    }
    return (await response.json()) as EnrollResponse;
  });

export const fetchPaymentClaim = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<PaymentInstructions | null> => {
    const response = await fetch(apiUrl(`/courses/${encodeURIComponent(slug)}/payment-claim`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching payment claim failed with status ${String(response.status)}`);
    }
    return (await response.json()) as PaymentInstructions | null;
  });

export const createPaymentClaim = createServerFn({ method: "POST" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<PaymentInstructions> => {
    const response = await fetch(apiUrl(`/courses/${encodeURIComponent(slug)}/payment-claim`), {
      method: "POST",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not start a payment claim");
    }
    return (await response.json()) as PaymentInstructions;
  });

export const submitMpesaReference = createServerFn({ method: "POST" })
  .validator((input: { slug: string; mpesaReference: string }) => input)
  .handler(async ({ data }): Promise<PaymentInstructions> => {
    const response = await fetch(
      apiUrl(`/courses/${encodeURIComponent(data.slug)}/payment-claim/reference`),
      {
        method: "POST",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify({ mpesaReference: data.mpesaReference }),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not submit your reference");
    }
    return (await response.json()) as PaymentInstructions;
  });

export const fetchCourseOutline = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<CourseOutline> => {
    const response = await fetch(apiUrl(`/learn/${encodeURIComponent(slug)}/outline`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(
        `Fetching outline for "${slug}" failed with status ${String(response.status)}`,
      );
    }
    return (await response.json()) as CourseOutline;
  });

export const completeLesson = createServerFn({ method: "POST" })
  .validator((lessonId: string) => lessonId)
  .handler(async ({ data: lessonId }): Promise<void> => {
    const response = await fetch(apiUrl(`/lessons/${encodeURIComponent(lessonId)}/complete`), {
      method: "POST",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save your progress");
    }
  });

export const saveLessonNote = createServerFn({ method: "POST" })
  .validator((input: { lessonId: string; note: string }) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(apiUrl(`/lessons/${encodeURIComponent(data.lessonId)}/note`), {
      method: "PUT",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ note: data.note }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save your note");
    }
  });

export const fetchDashboard = createServerFn({ method: "GET" }).handler(
  async (): Promise<DashboardResponse> => {
    const response = await fetch(apiUrl("/me/dashboard"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching dashboard failed with status ${String(response.status)}`);
    }
    return (await response.json()) as DashboardResponse;
  },
);

export const fetchAccountSummary = createServerFn({ method: "GET" }).handler(
  async (): Promise<AccountSummary> => {
    const response = await fetch(apiUrl("/me/summary"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching account summary failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AccountSummary;
  },
);

// ---------------------------------------------------------------------------
// Studio — per-item saves, validation, approvals inbox.
// ---------------------------------------------------------------------------

export const updateStudioLesson = createServerFn({ method: "POST" })
  .validator((input: { courseId: string; lessonId: string; lesson: StudioLessonPatch }) => input)
  .handler(async ({ data }): Promise<StudioCourse> => {
    const response = await fetch(
      apiUrl(
        `/studio/courses/${encodeURIComponent(data.courseId)}/lessons/${encodeURIComponent(data.lessonId)}`,
      ),
      {
        method: "PATCH",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify(data.lesson),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save the lesson");
    }
    return (await response.json()) as StudioCourse;
  });

export const updateStudioModule = createServerFn({ method: "POST" })
  .validator(
    (input: { courseId: string; moduleId: string; courseModule: StudioModulePatch }) => input,
  )
  .handler(async ({ data }): Promise<StudioCourse> => {
    const response = await fetch(
      apiUrl(
        `/studio/courses/${encodeURIComponent(data.courseId)}/modules/${encodeURIComponent(data.moduleId)}`,
      ),
      {
        method: "PATCH",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify(data.courseModule),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save the module");
    }
    return (await response.json()) as StudioCourse;
  });

export const fetchStudioValidation = createServerFn({ method: "GET" })
  .validator((courseId: string) => courseId)
  .handler(async ({ data: courseId }): Promise<StudioValidationIssue[]> => {
    const response = await fetch(
      apiUrl(`/studio/courses/${encodeURIComponent(courseId)}/validation`),
      {
        headers: authHeader(),
      },
    );
    if (!response.ok) {
      throw new Error(`Fetching validation failed with status ${String(response.status)}`);
    }
    return (await response.json()) as StudioValidationIssue[];
  });

export const fetchApprovalsInbox = createServerFn({ method: "GET" }).handler(
  async (): Promise<ApprovalsInboxResponse> => {
    const response = await fetch(apiUrl("/studio/approvals"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching approvals failed with status ${String(response.status)}`);
    }
    return (await response.json()) as ApprovalsInboxResponse;
  },
);

export const decideUnlockRequest = createServerFn({ method: "POST" })
  .validator((input: { id: string; decision: "approve" | "reject"; note?: string }) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(
      apiUrl(`/studio/approvals/unlock/${encodeURIComponent(data.id)}/${data.decision}`),
      {
        method: "POST",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify({ note: data.note }),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not record your decision");
    }
  });

export const decideCertificateRequest = createServerFn({ method: "POST" })
  .validator((input: { id: string; decision: "approve" | "reject"; note?: string }) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(
      apiUrl(`/studio/approvals/certificate/${encodeURIComponent(data.id)}/${data.decision}`),
      {
        method: "POST",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify({ note: data.note }),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not record your decision");
    }
  });

export const bulkApproveUnlock = createServerFn({ method: "POST" })
  .validator((ids: string[]) => ids)
  .handler(async ({ data: ids }): Promise<{ approved: number }> => {
    const response = await fetch(apiUrl("/studio/approvals/unlock/approve-bulk"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not approve these requests");
    }
    return (await response.json()) as { approved: number };
  });

export const fetchAdminPaymentClaims = createServerFn({ method: "GET" })
  .validator((query: AdminPaymentClaimListQuery) => query)
  .handler(async ({ data }): Promise<AdminPaymentClaimListResponse> => {
    const params = new URLSearchParams();
    const entries = Object.entries(data) as [string, string | undefined][];
    for (const [key, value] of entries) {
      if (value !== undefined) params.set(key, value);
    }
    const response = await fetch(apiUrl(`/admin/payment-claims?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching payment claims failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminPaymentClaimListResponse;
  });

export const decidePaymentClaim = createServerFn({ method: "POST" })
  .validator((input: { id: string; decision: "approve" | "reject"; note?: string }) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(
      apiUrl(`/admin/payment-claims/${encodeURIComponent(data.id)}/${data.decision}`),
      {
        method: "POST",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify({ note: data.note }),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not record your decision");
    }
  });

export const bulkApproveCertificate = createServerFn({ method: "POST" })
  .validator((ids: string[]) => ids)
  .handler(async ({ data: ids }): Promise<{ approved: number }> => {
    const response = await fetch(apiUrl("/studio/approvals/certificate/approve-bulk"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ ids }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not approve these requests");
    }
    return (await response.json()) as { approved: number };
  });

// ---------------------------------------------------------------------------
// Quizzes, gate unlock requests, certificate requests (learner-facing).
// ---------------------------------------------------------------------------

export const startQuizAttempt = createServerFn({ method: "POST" })
  .validator((quizId: string) => quizId)
  .handler(async ({ data: quizId }): Promise<StartQuizAttemptResponse> => {
    const response = await fetch(apiUrl(`/quizzes/${encodeURIComponent(quizId)}/attempts`), {
      method: "POST",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not start the quiz");
    }
    return (await response.json()) as StartQuizAttemptResponse;
  });

export const submitQuizAttempt = createServerFn({ method: "POST" })
  .validator((input: { attemptId: string; answers: Record<string, string[]> }) => input)
  .handler(async ({ data }): Promise<SubmitQuizAttemptResponse> => {
    const response = await fetch(apiUrl(`/attempts/${encodeURIComponent(data.attemptId)}/submit`), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ answers: data.answers }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not submit the quiz");
    }
    return (await response.json()) as SubmitQuizAttemptResponse;
  });

export const requestGateUnlock = createServerFn({ method: "POST" })
  .validator((input: { gateId: string; message?: string }) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(apiUrl(`/gates/${encodeURIComponent(data.gateId)}/requests`), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ message: data.message }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not send your request");
    }
  });

export const requestCertificate = createServerFn({ method: "POST" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<void> => {
    const response = await fetch(
      apiUrl(`/courses/${encodeURIComponent(slug)}/certificate-request`),
      {
        method: "POST",
        headers: authHeader(),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not send your request");
    }
  });

export const fetchCertificateStatus = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<CertificateStatusResponse> => {
    const response = await fetch(
      apiUrl(`/courses/${encodeURIComponent(slug)}/certificate-status`),
      {
        headers: authHeader(),
      },
    );
    if (!response.ok) {
      throw new Error(`Fetching certificate status failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CertificateStatusResponse;
  });

// ---------------------------------------------------------------------------
// Admin: instructors, partners, invites — all admin endpoints are
// ADMIN-guarded on the API; instructor-invites endpoints are public (the
// token in the URL is the authentication).
// ---------------------------------------------------------------------------

export const fetchAdminInstructors = createServerFn({ method: "GET" })
  .validator((query: AdminInstructorListQuery) => query)
  .handler(async ({ data }): Promise<AdminInstructorSummary[]> => {
    const params = new URLSearchParams();
    const entries = Object.entries(data) as [string, string | undefined][];
    for (const [key, value] of entries) {
      if (value !== undefined) params.set(key, value);
    }
    const response = await fetch(apiUrl(`/admin/instructors?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching instructors failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminInstructorSummary[];
  });

export const fetchAdminInstructor = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<AdminInstructorDetail | null> => {
    const response = await fetch(apiUrl(`/admin/instructors/${encodeURIComponent(id)}`), {
      headers: authHeader(),
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Fetching instructor "${id}" failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminInstructorDetail;
  });

export const inviteInstructor = createServerFn({ method: "POST" })
  .validator((input: InviteInstructorRequest) => input)
  .handler(async ({ data }): Promise<{ id: string }> => {
    const response = await fetch(apiUrl("/admin/instructors/invite"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not send the invite");
    }
    return (await response.json()) as { id: string };
  });

export const promoteExistingUser = createServerFn({ method: "POST" })
  .validator((input: PromoteInstructorRequest) => input)
  .handler(async ({ data }): Promise<AdminInstructorSummary> => {
    const response = await fetch(apiUrl("/admin/instructors"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not promote this user");
    }
    return (await response.json()) as AdminInstructorSummary;
  });

export const updateInstructorStatus = createServerFn({ method: "POST" })
  .validator((input: { id: string; action: "suspend" | "reactivate" | "offboard" }) => input)
  .handler(async ({ data }): Promise<AdminInstructorSummary> => {
    const response = await fetch(
      apiUrl(`/admin/instructors/${encodeURIComponent(data.id)}/status`),
      {
        method: "PATCH",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify({ action: data.action }),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this instructor");
    }
    return (await response.json()) as AdminInstructorSummary;
  });

export const updateInstructorDetails = createServerFn({ method: "POST" })
  .validator((input: { id: string } & UpdateUserDetailsRequest) => input)
  .handler(async ({ data }): Promise<AdminInstructorSummary> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/admin/instructors/${encodeURIComponent(id)}/details`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this instructor");
    }
    return (await response.json()) as AdminInstructorSummary;
  });

export const updateLearnerDetails = createServerFn({ method: "POST" })
  .validator((input: { id: string } & UpdateUserDetailsRequest) => input)
  .handler(async ({ data }): Promise<AdminLearnerSummary> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/admin/learners/${encodeURIComponent(id)}/details`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this learner");
    }
    return (await response.json()) as AdminLearnerSummary;
  });

export const updateInstructorAffiliation = createServerFn({ method: "POST" })
  .validator((input: { id: string; affiliationType: string; partnerId?: string }) => input)
  .handler(async ({ data }): Promise<AdminInstructorSummary> => {
    const { id, ...body } = data;
    const response = await fetch(
      apiUrl(`/admin/instructors/${encodeURIComponent(id)}/affiliation`),
      {
        method: "PATCH",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this affiliation");
    }
    return (await response.json()) as AdminInstructorSummary;
  });

export const createInstructorAgreement = createServerFn({ method: "POST" })
  .validator(
    (input: {
      id: string;
      commissionBps: number;
      frequency: "DAILY" | "WEEKLY" | "MONTHLY";
      effectiveFrom: string;
      note?: string;
    }) => input,
  )
  .handler(async ({ data }): Promise<InstructorAgreement> => {
    const { id, ...body } = data;
    const response = await fetch(
      apiUrl(`/admin/instructors/${encodeURIComponent(id)}/agreements`),
      {
        method: "POST",
        headers: { "content-type": "application/json", ...authHeader() },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save this agreement");
    }
    return (await response.json()) as InstructorAgreement;
  });

export const fetchAgreementHistory = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<InstructorAgreement[]> => {
    const response = await fetch(
      apiUrl(`/admin/instructors/${encodeURIComponent(id)}/agreements`),
      { headers: authHeader() },
    );
    if (!response.ok) {
      throw new Error(`Fetching agreement history failed with status ${String(response.status)}`);
    }
    return (await response.json()) as InstructorAgreement[];
  });

export const fetchPartners = createServerFn({ method: "GET" })
  .validator((query: PartnerListQuery) => query)
  .handler(async ({ data }): Promise<Partner[]> => {
    const params = new URLSearchParams();
    const entries = Object.entries(data) as [string, string | undefined][];
    for (const [key, value] of entries) {
      if (value !== undefined) params.set(key, value);
    }
    const response = await fetch(apiUrl(`/admin/partners?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching partners failed with status ${String(response.status)}`);
    }
    return (await response.json()) as Partner[];
  });

export const fetchAdminPartner = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<Partner | null> => {
    const response = await fetch(apiUrl(`/admin/partners/${encodeURIComponent(id)}`), {
      headers: authHeader(),
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Fetching partner "${id}" failed with status ${String(response.status)}`);
    }
    return (await response.json()) as Partner;
  });

export const createPartner = createServerFn({ method: "POST" })
  .validator((input: PartnerInput) => input)
  .handler(async ({ data }): Promise<Partner> => {
    const response = await fetch(apiUrl("/admin/partners"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not create the partner");
    }
    return (await response.json()) as Partner;
  });

export const updatePartner = createServerFn({ method: "POST" })
  .validator((input: { id: string } & PartnerInput) => input)
  .handler(async ({ data }): Promise<Partner> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/admin/partners/${encodeURIComponent(id)}`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update the partner");
    }
    return (await response.json()) as Partner;
  });

export const setPartnerStatus = createServerFn({ method: "POST" })
  .validator((input: { id: string; isActive: boolean }) => input)
  .handler(async ({ data }): Promise<Partner> => {
    const response = await fetch(apiUrl(`/admin/partners/${encodeURIComponent(data.id)}/status`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ isActive: data.isActive }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update the partner");
    }
    return (await response.json()) as Partner;
  });

export const fetchInvitePreview = createServerFn({ method: "GET" })
  .validator((token: string) => token)
  .handler(async ({ data: token }): Promise<InvitePreview> => {
    const response = await fetch(apiUrl(`/instructor-invites/${encodeURIComponent(token)}`));
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "This invite could not be found");
    }
    return (await response.json()) as InvitePreview;
  });

export const acceptInstructorInvite = createServerFn({ method: "POST" })
  .validator((input: { token: string } & AcceptInviteRequest) => input)
  .handler(async ({ data }): Promise<MeResponse> => {
    const { token, ...body } = data;
    const response = await fetch(
      apiUrl(`/instructor-invites/${encodeURIComponent(token)}/accept`),
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not accept this invite");
    }
    const session = (await response.json()) as AuthSessionResponse;
    setSessionCookie(session.token);
    return session.user;
  });

export const fetchMyInstructorAgreement = createServerFn({ method: "GET" }).handler(
  async (): Promise<MyInstructorAgreementResponse> => {
    const response = await fetch(apiUrl("/me/instructor/agreement"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching your agreement failed with status ${String(response.status)}`);
    }
    return (await response.json()) as MyInstructorAgreementResponse;
  },
);

export const fetchMyInstructorSummary = createServerFn({ method: "GET" }).handler(
  async (): Promise<InstructorAccountSummary> => {
    const response = await fetch(apiUrl("/me/instructor/summary"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching your summary failed with status ${String(response.status)}`);
    }
    return (await response.json()) as InstructorAccountSummary;
  },
);

// ---------------------------------------------------------------------------
// Admin oversight — all learners, all courses (view + suspend/reactivate,
// publish/unpublish/feature). Not a content editor.
// ---------------------------------------------------------------------------

export const fetchAdminLearners = createServerFn({ method: "GET" })
  .validator((query: AdminLearnerListQuery) => query)
  .handler(async ({ data }): Promise<AdminLearnerSummary[]> => {
    const params = new URLSearchParams();
    if (data.search) params.set("search", data.search);
    if (data.status) params.set("status", data.status);
    if (data.sort) params.set("sort", data.sort);
    const response = await fetch(apiUrl(`/admin/learners?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching learners failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminLearnerSummary[];
  });

export const fetchAdminLearner = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<AdminLearnerDetail | null> => {
    const response = await fetch(apiUrl(`/admin/learners/${encodeURIComponent(id)}`), {
      headers: authHeader(),
    });
    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Fetching learner "${id}" failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminLearnerDetail;
  });

export const updateLearnerStatus = createServerFn({ method: "POST" })
  .validator((input: { id: string; action: "suspend" | "reactivate" }) => input)
  .handler(async ({ data }): Promise<AdminLearnerSummary> => {
    const response = await fetch(apiUrl(`/admin/learners/${encodeURIComponent(data.id)}/status`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ action: data.action }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this learner");
    }
    return (await response.json()) as AdminLearnerSummary;
  });

export const fetchAdminCourses = createServerFn({ method: "GET" })
  .validator((query: AdminCourseListQuery) => query)
  .handler(async ({ data }): Promise<AdminCourseSummary[]> => {
    const params = new URLSearchParams();
    if (data.search) params.set("search", data.search);
    if (data.status) params.set("status", data.status);
    if (data.priceFilter) params.set("priceFilter", data.priceFilter);
    const response = await fetch(apiUrl(`/admin/courses?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching courses failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminCourseSummary[];
  });

export const updateAdminCourseStatus = createServerFn({ method: "POST" })
  .validator((input: { id: string; status: CourseStatus }) => input)
  .handler(async ({ data }): Promise<AdminCourseSummary> => {
    const response = await fetch(apiUrl(`/admin/courses/${encodeURIComponent(data.id)}/status`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ status: data.status }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this course");
    }
    return (await response.json()) as AdminCourseSummary;
  });

export const fetchAdminFinanceSummary = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminFinanceSummary> => {
    const response = await fetch(apiUrl("/admin/finances"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching finance summary failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminFinanceSummary;
  },
);

export const fetchAdminDashboard = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminDashboardResponse> => {
    const response = await fetch(apiUrl("/admin/dashboard"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching admin dashboard failed with status ${String(response.status)}`);
    }
    return (await response.json()) as AdminDashboardResponse;
  },
);

export const updateAdminCourseFeatured = createServerFn({ method: "POST" })
  .validator((input: { id: string; isFeatured: boolean }) => input)
  .handler(async ({ data }): Promise<AdminCourseSummary> => {
    const response = await fetch(apiUrl(`/admin/courses/${encodeURIComponent(data.id)}/featured`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify({ isFeatured: data.isFeatured }),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this course");
    }
    return (await response.json()) as AdminCourseSummary;
  });

// ---------------------------------------------------------------------------
// WhatsApp — account linking (learner-facing) and broadcasts (admin-facing).
// ---------------------------------------------------------------------------

export const updateWhatsAppNotifications = createServerFn({ method: "POST" })
  .validator((input: UpdateNotificationPreferenceRequest) => input)
  .handler(async ({ data }): Promise<NotificationPreferenceResponse> => {
    const response = await fetch(apiUrl("/me/whatsapp/notifications"), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error(
        (await parseErrorDetail(response)) ?? "Could not update your notification preference",
      );
    }
    return (await response.json()) as NotificationPreferenceResponse;
  });

export const fetchWhatsAppBroadcasts = createServerFn({ method: "GET" }).handler(
  async (): Promise<WhatsAppBroadcast[]> => {
    const response = await fetch(apiUrl("/admin/whatsapp/broadcasts"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching broadcasts failed with status ${String(response.status)}`);
    }
    return (await response.json()) as WhatsAppBroadcast[];
  },
);

export const createWhatsAppBroadcast = createServerFn({ method: "POST" })
  .validator((input: CreateBroadcastRequest) => input)
  .handler(async ({ data }): Promise<WhatsAppBroadcast> => {
    const response = await fetch(apiUrl("/admin/whatsapp/broadcasts"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not send the broadcast");
    }
    return (await response.json()) as WhatsAppBroadcast;
  });

export const fetchWhatsAppSessionStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<WhatsAppSessionStatus> => {
    const response = await fetch(apiUrl("/admin/whatsapp/session"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(
        `Fetching WhatsApp session status failed with status ${String(response.status)}`,
      );
    }
    return (await response.json()) as WhatsAppSessionStatus;
  },
);

export const fetchWhatsAppQr = createServerFn({ method: "GET" }).handler(
  async (): Promise<WhatsAppQr> => {
    const response = await fetch(apiUrl("/admin/whatsapp/session/qr"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching WhatsApp QR failed with status ${String(response.status)}`);
    }
    return (await response.json()) as WhatsAppQr;
  },
);

export const restartWhatsAppSession = createServerFn({ method: "POST" }).handler(
  async (): Promise<WhatsAppSessionStatus> => {
    const response = await fetch(apiUrl("/admin/whatsapp/session/restart"), {
      method: "POST",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not restart the session");
    }
    return (await response.json()) as WhatsAppSessionStatus;
  },
);

export const fetchWhatsAppLinkNumber = createServerFn({ method: "GET" }).handler(
  async (): Promise<WhatsAppLinkNumberValue> => {
    const response = await fetch(apiUrl("/admin/whatsapp/session/number"), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching the WhatsApp number failed with status ${String(response.status)}`);
    }
    return (await response.json()) as WhatsAppLinkNumberValue;
  },
);

export const setWhatsAppLinkNumber = createServerFn({ method: "POST" })
  .validator((input: SetWhatsAppLinkNumberRequest) => input)
  .handler(async ({ data }): Promise<WhatsAppLinkNumberValue> => {
    const response = await fetch(apiUrl("/admin/whatsapp/session/number"), {
      method: "PUT",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not save the number");
    }
    return (await response.json()) as WhatsAppLinkNumberValue;
  });

// ---------------------------------------------------------------------------
// Partnership applications ("Partner with us")
// ---------------------------------------------------------------------------

export const submitPartnershipApplication = createServerFn({ method: "POST" })
  .validator((input: SubmitPartnershipApplicationRequest) => input)
  .handler(async ({ data }): Promise<{ id: string }> => {
    const response = await fetch(apiUrl("/applications"), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not submit your application");
    }
    return (await response.json()) as { id: string };
  });

export const fetchAdminPartnershipApplications = createServerFn({ method: "GET" })
  .validator((query: AdminPartnershipApplicationListQuery) => query)
  .handler(async ({ data }): Promise<PartnershipApplication[]> => {
    const params = new URLSearchParams();
    params.set("status", data.status);
    if (data.search) params.set("search", data.search);
    const response = await fetch(apiUrl(`/admin/applications?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching applications failed with status ${String(response.status)}`);
    }
    return (await response.json()) as PartnershipApplication[];
  });

export const approvePartnershipApplication = createServerFn({ method: "POST" })
  .validator((input: { id: string } & ApprovePartnershipApplicationRequest) => input)
  .handler(async ({ data }): Promise<PartnershipApplication> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/admin/applications/${id}/approve`), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not approve this application");
    }
    return (await response.json()) as PartnershipApplication;
  });

export const rejectPartnershipApplication = createServerFn({ method: "POST" })
  .validator((input: { id: string } & RejectPartnershipApplicationRequest) => input)
  .handler(async ({ data }): Promise<PartnershipApplication> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/admin/applications/${id}/reject`), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not reject this application");
    }
    return (await response.json()) as PartnershipApplication;
  });

// ---------------------------------------------------------------------------
// Cohorts
// ---------------------------------------------------------------------------

export const fetchCohorts = createServerFn({ method: "GET" }).handler(
  async (): Promise<CohortSummary[]> => {
    const response = await fetch(apiUrl("/cohorts"), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching cohorts failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CohortSummary[];
  },
);

export const createCohort = createServerFn({ method: "POST" })
  .validator((input: CreateCohortRequest) => input)
  .handler(async ({ data }): Promise<CohortSummary> => {
    const response = await fetch(apiUrl("/cohorts"), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not create this cohort");
    }
    return (await response.json()) as CohortSummary;
  });

export const fetchCohort = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<CohortSummary> => {
    const response = await fetch(apiUrl(`/cohorts/${id}`), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching cohort "${id}" failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CohortSummary;
  });

export const updateCohort = createServerFn({ method: "POST" })
  .validator((input: { id: string } & UpdateCohortRequest) => input)
  .handler(async ({ data }): Promise<CohortSummary> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/cohorts/${id}`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this cohort");
    }
    return (await response.json()) as CohortSummary;
  });

export const deleteCohort = createServerFn({ method: "POST" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<void> => {
    const response = await fetch(apiUrl(`/cohorts/${id}`), {
      method: "DELETE",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not delete this cohort");
    }
  });

export const fetchCohortMembers = createServerFn({ method: "GET" })
  .validator((id: string) => id)
  .handler(async ({ data: id }): Promise<CohortMember[]> => {
    const response = await fetch(apiUrl(`/cohorts/${id}/members`), { headers: authHeader() });
    if (!response.ok) {
      throw new Error(`Fetching cohort members failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CohortMember[];
  });

export const addCohortMember = createServerFn({ method: "POST" })
  .validator((input: { id: string } & AddCohortMemberRequest) => input)
  .handler(async ({ data }): Promise<CohortMember> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/cohorts/${id}/members`), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not add this member");
    }
    return (await response.json()) as CohortMember;
  });

export const updateCohortMemberRole = createServerFn({ method: "POST" })
  .validator((input: { id: string; userId: string } & UpdateCohortMemberRoleRequest) => input)
  .handler(async ({ data }): Promise<CohortMember> => {
    const { id, userId, ...body } = data;
    const response = await fetch(apiUrl(`/cohorts/${id}/members/${userId}`), {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not update this member's role");
    }
    return (await response.json()) as CohortMember;
  });

export const removeCohortMember = createServerFn({ method: "POST" })
  .validator((input: { id: string; userId: string }) => input)
  .handler(async ({ data }): Promise<void> => {
    const response = await fetch(apiUrl(`/cohorts/${data.id}/members/${data.userId}`), {
      method: "DELETE",
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not remove this member");
    }
  });

export const fetchCohortMessages = createServerFn({ method: "GET" })
  .validator((input: { id: string } & CohortMessagesQuery) => input)
  .handler(async ({ data }): Promise<CohortMessagePage> => {
    const { id, ...query } = data;
    const params = new URLSearchParams();
    if (query.before) params.set("before", query.before);
    if (query.after) params.set("after", query.after);
    if (query.limit) params.set("limit", String(query.limit));
    const response = await fetch(apiUrl(`/cohorts/${id}/messages?${params.toString()}`), {
      headers: authHeader(),
    });
    if (!response.ok) {
      throw new Error(`Fetching cohort messages failed with status ${String(response.status)}`);
    }
    return (await response.json()) as CohortMessagePage;
  });

export const sendCohortMessage = createServerFn({ method: "POST" })
  .validator((input: { id: string } & SendCohortMessageRequest) => input)
  .handler(async ({ data }): Promise<CohortMessage> => {
    const { id, ...body } = data;
    const response = await fetch(apiUrl(`/cohorts/${id}/messages`), {
      method: "POST",
      headers: { "content-type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error((await parseErrorDetail(response)) ?? "Could not send this message");
    }
    return (await response.json()) as CohortMessage;
  });
