import { z } from "zod";

export const HowItWorksStepSchema = z.object({
  title: z.string().min(1),
  copy: z.string().min(1),
});
export type HowItWorksStep = z.infer<typeof HowItWorksStepSchema>;

/// Home-page marketing copy — everything on the landing page that's plain
/// hardcoded text rather than derived from real course/instructor/stat data
/// (the floating hero preview cards, course tiles, instructor cards, and
/// stat *values* stay data-driven; only labels/headlines live here).
export const HomeContentSchema = z.object({
  heroEyebrow: z.string().min(1),
  heroHeadline: z.string().min(1),
  /// Must be a substring of heroHeadline — the one word/phrase rendered in
  /// the display-serif accent style (e.g. "grow").
  heroHeadlineHighlight: z.string().min(1),
  heroDescription: z.string().min(1),
  heroPrimaryCtaLabel: z.string().min(1),
  heroSecondaryCtaLabel: z.string().min(1),
  tickerTopics: z.array(z.string().min(1)).min(1),
  coursesSectionEyebrow: z.string().min(1),
  coursesSectionTitle: z.string().min(1),
  howItWorksEyebrow: z.string().min(1),
  howItWorksTitle: z.string().min(1),
  howItWorksSteps: z.tuple([HowItWorksStepSchema, HowItWorksStepSchema, HowItWorksStepSchema]),
  expertsEyebrow: z.string().min(1),
  expertsTitle: z.string().min(1),
  expertsCopy: z.string().min(1),
  closingHeadline: z.string().min(1),
  closingHeadlineHighlight: z.string().min(1),
  closingCopy: z.string().min(1),
  closingCtaLabel: z.string().min(1),
});
export type HomeContent = z.infer<typeof HomeContentSchema>;

/// The copy the page has always shipped with — stored overrides are merged
/// onto this, field by field, so an admin only has to touch what they want
/// to change (and the page never renders a half-filled section).
export const DEFAULT_HOME_CONTENT: HomeContent = {
  heroEyebrow: "Online courses for changemakers across Africa",
  heroHeadline: "Learn practical skills that grow farms, businesses and communities.",
  heroHeadlineHighlight: "grow",
  heroDescription:
    "Centop Academy offers short, hands-on courses taught by people who do the work — learn at your own pace and earn a certificate.",
  heroPrimaryCtaLabel: "Browse courses",
  heroSecondaryCtaLabel: "How it works",
  tickerTopics: [
    "Climate-smart farming",
    "Water-wise irrigation",
    "Marketing",
    "Business finance",
    "Community recycling",
    "Composting",
    "Climate resilience",
    "Soil health",
  ],
  coursesSectionEyebrow: "Explore courses",
  coursesSectionTitle: "Start with what you need right now.",
  howItWorksEyebrow: "How it works",
  howItWorksTitle: "From curious to certified in three steps.",
  howItWorksSteps: [
    {
      title: "Pick a course",
      copy: "Short, practical lessons you can finish around your own schedule.",
    },
    {
      title: "Learn by doing",
      copy: "Videos, readings, quizzes and practical tasks — not just slides.",
    },
    {
      title: "Earn a certificate",
      copy: "Finish the lessons, pass the quizzes, and get something to show for it.",
    },
  ],
  expertsEyebrow: "Instructors",
  expertsTitle: "Learn with people who get it.",
  expertsCopy: "People who turn on-the-ground experience into thoughtful learning.",
  closingHeadline: "There's room to grow.",
  closingHeadlineHighlight: "grow.",
  closingCopy: "Come curious. Leave with something worth sharing.",
  closingCtaLabel: "Find your course",
};

/// Public — every page needs this to render the header/footer brand mark,
/// signed in or not.
export const PlatformSettingsSchema = z.object({
  name: z.string(),
  logoUrl: z.string().nullable(),
  homeContent: HomeContentSchema,
  /// CENTOP's M-Pesa paybill business number — shown to learners in manual
  /// payment instructions (see PaymentClaim in the payment schema). Public,
  /// since it's meant to be known to anyone paying.
  mpesaPaybillNumber: z.string().nullable(),
});
export type PlatformSettingsValue = z.infer<typeof PlatformSettingsSchema>;

export const UpdatePlatformSettingsRequestSchema = z.object({
  name: z.string().min(1).optional(),
  logoUrl: z.string().nullable().optional(),
  homeContent: HomeContentSchema.optional(),
  mpesaPaybillNumber: z.string().nullable().optional(),
});
export type UpdatePlatformSettingsRequest = z.infer<typeof UpdatePlatformSettingsRequestSchema>;
