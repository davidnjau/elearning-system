import { prisma } from "../src/index.js";

// ---------------------------------------------------------------------------
// Seed data copied/translated from reference/lovable/src/lib/academy-data.ts
// (the exported Lovable prototype's hard-coded content), with the following
// deliberate deviations — each is a Phase 1 decision, not an oversight:
//
// - Instructor NAMES use the spec's authoritative list (3 of the prototype's
//   6 instructors have a "Sample " prefix on their name; the spec's seed
//   note does not), and the "Sample " prefix is stripped from every
//   headline/role string too, since that's user-facing copy, not just data.
// - Money is converted to integer minor units (KSh * 100) per spec section 5.
// - Module 4 in the two 4-module courses is NOT seeded as "Module 4" — the
//   prototype's `sharedCurriculum` helper falls back to that literal string
//   past its 3 named titles, which is exactly the "Module 4 is titled
//   'Module 4'" bug CLAUDE.md says the rebuild must not reproduce. Real
//   titles are given instead.
// - Lesson `type` is synthesized (prototype has no type data at all): cycles
//   READING/VIDEO/READING/QUIZ per module so the UI has real variety to
//   render against.
// - `isPreview` is set on exactly the first lesson of the first module per
//   course (prototype has no preview flag) so the "Preview" button state is
//   testable.
// - `ratingAvg`/`ratingCount` are invented flat placeholders (no rating data
//   exists in the prototype at all) — not sourced, flagged here.
// - `durationMinutes`/`lessonCount` are NEVER stored on Course — always
//   computed live by CatalogService from these Lesson rows.
// ---------------------------------------------------------------------------

interface SeedLesson {
  title: string;
}

interface SeedModule {
  title: string;
  lessons: SeedLesson[];
}

interface SeedInstructor {
  name: string;
  slug: string;
  headline: string;
  expertiseTags: string[];
  country: string;
  isFeatured: boolean;
}

interface SeedCourse {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  categorySlug: string;
  instructorSlug: string;
  format: "SELF_PACED" | "LIVE" | "HYBRID";
  level: "INTRODUCTORY" | "ADVANCED";
  priceKsh: number;
  learners: number;
  outcomes: string[];
  audience: string;
  modules: SeedModule[];
}

interface SeedArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readMinutes: number;
  authorSlug: string;
  daysAgo: number;
}

const CATEGORIES = [
  { slug: "agriculture", name: "Agriculture" },
  { slug: "sustainability", name: "Sustainability" },
  { slug: "business-skills", name: "Business skills" },
];

const INSTRUCTORS: SeedInstructor[] = [
  {
    name: "Amina Wekesa",
    slug: "amina-wekesa",
    headline: "Agronomist & learning facilitator",
    expertiseTags: ["Climate-smart agriculture", "Soil health"],
    country: "Kenya",
    isFeatured: true,
  },
  {
    name: "Nia Okafor",
    slug: "nia-okafor",
    headline: "Small-business finance coach",
    expertiseTags: ["Small business", "Financial confidence"],
    country: "Nigeria",
    isFeatured: true,
  },
  {
    name: "Tendai Moyo",
    slug: "tendai-moyo",
    headline: "Circular-economy trainer",
    expertiseTags: ["Community projects", "Circular economy"],
    country: "Zimbabwe",
    isFeatured: true,
  },
  {
    name: "Nuru Kamau",
    slug: "nuru-kamau",
    headline: "Irrigation learning specialist",
    expertiseTags: ["Water stewardship", "Farm planning"],
    country: "Kenya",
    isFeatured: true,
  },
  {
    name: "Chika Mensah",
    slug: "chika-mensah",
    headline: "Digital-marketing trainer",
    expertiseTags: ["Digital storytelling", "Small business"],
    country: "Ghana",
    isFeatured: false,
  },
  {
    name: "Zola Dlamini",
    slug: "zola-dlamini",
    headline: "Community sustainability educator",
    expertiseTags: ["Composting", "Community learning"],
    country: "South Africa",
    isFeatured: false,
  },
];

const LEARNERS = [
  { name: "John Mungai", email: "john.mungai@example.com", country: "Kenya" },
  { name: "David Njau", email: "david.njau@example.com", country: "Kenya" },
];

// `sharedCurriculum`'s 3 named module titles, repeated by position across
// every course in the prototype (the 4th module, where it exists, falls
// back to "Module N" in the prototype — replaced below with real titles).
const MODULE_TITLES_BY_POSITION: readonly [string, string, string] = [
  "Start with the essentials",
  "Turn insight into action",
  "Plan your next step",
];

const COURSES: SeedCourse[] = [
  {
    slug: "climate-smart-farming",
    title: "Climate-Smart Farming for a Changing Season",
    subtitle: "Build more resilient farms from the ground up.",
    description:
      "Explore practical approaches to soil health, water stewardship and crop diversity. Learn how to adapt your growing plan to a changing climate using tools that make sense on the ground.",
    categorySlug: "agriculture",
    instructorSlug: "amina-wekesa",
    format: "SELF_PACED",
    level: "INTRODUCTORY",
    priceKsh: 0,
    learners: 1200,
    outcomes: [
      "Assess soil health and build an improvement plan",
      "Compare water-wise growing approaches",
      "Choose crop diversity strategies for local conditions",
      "Create a seasonal resilience action plan",
    ],
    audience:
      "Smallholder farming teams, agricultural extension professionals, and anyone ready to explore climate resilience in agriculture.",
    modules: [
      {
        title: MODULE_TITLES_BY_POSITION[0],
        lessons: ["The changing season", "Climate signals on the farm", "Your starting point"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[1],
        lessons: ["Living soils", "Cover, compost and crop rotation", "A soil action plan"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[2],
        lessons: ["Every drop counts", "Water-smart choices", "Designing for your context"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: "Put your plan into practice",
        lessons: ["Put it into practice", "Share your farm plan", "A next-season checklist"].map(
          (title) => ({ title }),
        ),
      },
    ],
  },
  {
    slug: "small-business-finance",
    title: "Small Business Finance, Step by Step",
    subtitle: "Make confident decisions with the numbers you have.",
    description:
      "Build a friendly, practical relationship with your business finances. Learn to map income and costs, understand cash flow, and make a budget you can actually use.",
    categorySlug: "business-skills",
    instructorSlug: "nia-okafor",
    format: "SELF_PACED",
    level: "INTRODUCTORY",
    priceKsh: 3600,
    learners: 860,
    outcomes: [
      "Sort business income and costs",
      "Read a simple cash-flow forecast",
      "Build a realistic operating budget",
      "Set your next financial priority",
    ],
    audience:
      "Early-stage founders, informal business owners and practical optimists who want more confidence in their money decisions.",
    modules: [
      {
        title: MODULE_TITLES_BY_POSITION[0],
        lessons: ["Your money map", "Find the numbers that matter", "Costs and pricing basics"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[1],
        lessons: ["Cash flow, made clear", "Plan for the quiet months", "A cash-flow snapshot"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[2],
        lessons: ["Budget with intention", "Set a business goal", "A useful next step"].map(
          (title) => ({ title }),
        ),
      },
    ],
  },
  {
    slug: "community-recycling",
    title: "Start a Community Recycling Initiative",
    subtitle: "Turn a local waste challenge into a shared opportunity.",
    description:
      "Learn how to map a neighbourhood waste challenge, bring local partners into the conversation, and shape a small recycling pilot grounded in the community.",
    categorySlug: "sustainability",
    instructorSlug: "tendai-moyo",
    format: "HYBRID",
    level: "INTRODUCTORY",
    priceKsh: 5500,
    learners: 690,
    outcomes: [
      "Map a local material journey",
      "Identify community partners and shared goals",
      "Choose a manageable pilot to test",
      "Plan a thoughtful way to learn and improve",
    ],
    audience:
      "Community organizers, local environmental groups, educators and teams building practical sustainability projects.",
    modules: [
      {
        title: MODULE_TITLES_BY_POSITION[0],
        lessons: [
          "See the system",
          "Materials in your neighbourhood",
          "Who is already involved?",
        ].map((title) => ({ title })),
      },
      {
        title: MODULE_TITLES_BY_POSITION[1],
        lessons: ["Learn with the community", "Ask better questions", "A shared goal"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[2],
        lessons: [
          "Design a small pilot",
          "Make it work locally",
          "Your first measure of progress",
        ].map((title) => ({ title })),
      },
      {
        title: "Keep the momentum going",
        lessons: ["Keep the momentum", "Tell your story", "What's next?"].map((title) => ({
          title,
        })),
      },
    ],
  },
  {
    slug: "water-wise-irrigation",
    title: "Water-Wise Irrigation for Small Farms",
    subtitle: "Use water thoughtfully, without overcomplicating your plan.",
    description:
      "Compare practical irrigation options and learn how to plan water use around local crops, soils, seasons and available resources.",
    categorySlug: "agriculture",
    instructorSlug: "nuru-kamau",
    format: "LIVE",
    level: "ADVANCED",
    priceKsh: 4500,
    learners: 540,
    outcomes: [
      "Estimate a crop's water needs",
      "Compare irrigation approaches",
      "Notice common water losses",
      "Draft a context-specific irrigation plan",
    ],
    audience:
      "Agricultural advisors and growers looking for a practical next step in water management.",
    modules: [
      {
        title: MODULE_TITLES_BY_POSITION[0],
        lessons: ["Know your water context", "Crop and soil needs", "A simple water audit"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[1],
        lessons: ["Compare your options", "Plan a system", "Common maintenance checks"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[2],
        lessons: ["Water with intention", "Build your irrigation plan", "Share and refine"].map(
          (title) => ({ title }),
        ),
      },
    ],
  },
  {
    slug: "marketing-with-your-phone",
    title: "Market Your Business with Your Phone",
    subtitle: "Create clear messages with the tools already in your hand.",
    description:
      "Develop a straightforward digital marketing habit. Find the right words for your business, plan approachable content and learn to read the signals your customers share.",
    categorySlug: "business-skills",
    instructorSlug: "chika-mensah",
    format: "SELF_PACED",
    level: "INTRODUCTORY",
    priceKsh: 2900,
    learners: 1100,
    outcomes: [
      "Explain what makes your business distinct",
      "Write a clear, useful customer message",
      "Plan simple content for a week",
      "Learn from customer responses",
    ],
    audience:
      "Founders and small teams who want to show up more consistently online without a complicated marketing stack.",
    modules: [
      {
        title: MODULE_TITLES_BY_POSITION[0],
        lessons: ["Your story, simply", "Who you serve", "A clear business message"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[1],
        lessons: ["Make it easy to see", "Photo and video basics", "A one-week content rhythm"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[2],
        lessons: ["Learn from the signals", "Talk with your customers", "Your next-week plan"].map(
          (title) => ({ title }),
        ),
      },
    ],
  },
  {
    slug: "community-composting",
    title: "The Community Composting Starter Kit",
    subtitle: "Turn everyday food scraps into a shared resource.",
    description:
      "Discover the fundamentals of a small-scale composting project. Explore what belongs, who can help and how to keep a community compost pilot useful and welcoming.",
    categorySlug: "sustainability",
    instructorSlug: "zola-dlamini",
    format: "HYBRID",
    level: "INTRODUCTORY",
    priceKsh: 0,
    learners: 770,
    outcomes: [
      "Identify compostable materials",
      "Choose a realistic starting setup",
      "Set out useful community roles",
      "Keep a composting pilot on track",
    ],
    audience:
      "Neighbourhood groups, schools, market teams and anyone curious about a simple circular-economy project.",
    modules: [
      {
        title: MODULE_TITLES_BY_POSITION[0],
        lessons: ["Meet your materials", "What compost needs", "Choose your starting place"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[1],
        lessons: ["Build the habit", "A small, steady routine", "Invite your community in"].map(
          (title) => ({ title }),
        ),
      },
      {
        title: MODULE_TITLES_BY_POSITION[2],
        lessons: ["Keep it healthy", "Notice and adjust", "Your starter checklist"].map(
          (title) => ({ title }),
        ),
      },
    ],
  },
];

// First 3 are ported from the prototype (label/title/read-time only — it has
// no body text at all); last 3 are invented to make "latest 3 of N" testable.
const ARTICLES: SeedArticle[] = [
  {
    slug: "what-changes-when-learning-starts-with-the-land",
    title: "What changes when learning starts with the land?",
    excerpt: "A field-first approach to agricultural learning changes what sticks.",
    category: "Field notes",
    readMinutes: 6,
    authorSlug: "amina-wekesa",
    daysAgo: 6,
  },
  {
    slug: "a-clearer-way-to-talk-about-small-business-cash-flow",
    title: "A clearer way to talk about small-business cash flow",
    excerpt: "Cash flow doesn't have to be confusing — a simpler frame helps it click.",
    category: "Ideas",
    readMinutes: 4,
    authorSlug: "nia-okafor",
    daysAgo: 5,
  },
  {
    slug: "the-power-of-starting-small-together",
    title: "The power of starting small, together",
    excerpt: "Small, shared pilots often outlast big solo plans.",
    category: "Community",
    readMinutes: 5,
    authorSlug: "tendai-moyo",
    daysAgo: 4,
  },
  {
    slug: "reading-the-weather-without-an-app",
    title: "Reading the weather without an app",
    excerpt: "Local signals are often faster than a forecast.",
    category: "Field notes",
    readMinutes: 5,
    authorSlug: "nuru-kamau",
    daysAgo: 3,
  },
  {
    slug: "the-marketing-plan-you-can-run-from-a-feature-phone",
    title: "The marketing plan you can run from a feature phone",
    excerpt: "You don't need a full stack to show up consistently online.",
    category: "Ideas",
    readMinutes: 4,
    authorSlug: "chika-mensah",
    daysAgo: 2,
  },
  {
    slug: "what-a-compost-pile-teaches-about-patience",
    title: "What a compost pile teaches about patience",
    excerpt: "Good compost, like good habits, rewards a steady routine.",
    category: "Community",
    readMinutes: 3,
    authorSlug: "zola-dlamini",
    daysAgo: 1,
  },
];

const LESSON_TYPE_CYCLE = ["READING", "VIDEO", "READING", "QUIZ"] as const;

function lessonDurationMinutes(lessonIndexInModule: number): number {
  // Same formula as the prototype's sharedCurriculum (`8 + lessonIndex * 3`),
  // computed directly rather than string-parsed since there's no live
  // import of reference/lovable's TS file at runtime — the resulting
  // numbers are identical.
  return 8 + lessonIndexInModule * 3;
}

function lessonContent(type: string, title: string): { body: string } | Record<string, never> {
  if (type === "READING") {
    return { body: `${title} — full content coming soon.` };
  }
  return {};
}

async function seedCategories(): Promise<Map<string, string>> {
  const idBySlug = new Map<string, string>();
  for (const category of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: { name: category.name },
    });
    idBySlug.set(category.slug, row.id);
  }
  return idBySlug;
}

async function seedInstructors(): Promise<Map<string, string>> {
  const userIdBySlug = new Map<string, string>();

  for (const instructor of INSTRUCTORS) {
    const email = `${instructor.slug}@centop.example`;
    const user = await prisma.user.upsert({
      where: { email },
      create: { email, name: instructor.name, country: instructor.country },
      update: { name: instructor.name, country: instructor.country },
    });

    await prisma.userRole.upsert({
      where: { userId_role: { userId: user.id, role: "INSTRUCTOR" } },
      create: { userId: user.id, role: "INSTRUCTOR" },
      update: {},
    });

    await prisma.instructorProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        slug: instructor.slug,
        headline: instructor.headline,
        expertiseTags: instructor.expertiseTags,
        isFeatured: instructor.isFeatured,
      },
      update: {
        headline: instructor.headline,
        expertiseTags: instructor.expertiseTags,
        isFeatured: instructor.isFeatured,
      },
    });

    userIdBySlug.set(instructor.slug, user.id);
  }

  return userIdBySlug;
}

async function seedLearners(): Promise<void> {
  for (const learner of LEARNERS) {
    const user = await prisma.user.upsert({
      where: { email: learner.email },
      create: { email: learner.email, name: learner.name, country: learner.country },
      update: { name: learner.name, country: learner.country },
    });

    await prisma.userRole.upsert({
      where: { userId_role: { userId: user.id, role: "LEARNER" } },
      create: { userId: user.id, role: "LEARNER" },
      update: {},
    });
  }
}

async function seedCourses(
  categoryIdBySlug: Map<string, string>,
  instructorUserIdBySlug: Map<string, string>,
): Promise<void> {
  for (const [index, course] of COURSES.entries()) {
    const categoryId = categoryIdBySlug.get(course.categorySlug);
    const instructorUserId = instructorUserIdBySlug.get(course.instructorSlug);
    if (!categoryId || !instructorUserId) {
      throw new Error(`Seed data error: missing category/instructor for course ${course.slug}`);
    }

    const priceMinor = course.priceKsh * 100;
    let durationMinutesTotal = 0;
    for (const courseModule of course.modules) {
      for (let i = 0; i < courseModule.lessons.length; i++) {
        durationMinutesTotal += lessonDurationMinutes(i);
      }
    }

    const courseRow = await prisma.course.upsert({
      where: { slug: course.slug },
      create: {
        slug: course.slug,
        title: course.title,
        subtitle: course.subtitle,
        description: course.description,
        categoryId,
        instructorUserId,
        level: course.level,
        format: course.format,
        priceMinor,
        isFree: priceMinor === 0,
        status: "PUBLISHED",
        outcomes: course.outcomes,
        audience: course.audience,
        thumbnailUrl: `/images/courses/${course.slug}.jpg`,
        certificateMode: "AUTO",
        isFeatured: index < 3,
        // Invented placeholders — no Review table exists yet to source a
        // real rating from. Flagged here, not silently made up elsewhere.
        ratingAvg: 4.8,
        ratingCount: Math.round(course.learners * 0.3),
        enrollmentCount: course.learners,
        durationMinutesCache: durationMinutesTotal,
      },
      update: {
        title: course.title,
        subtitle: course.subtitle,
        description: course.description,
        categoryId,
        instructorUserId,
        level: course.level,
        format: course.format,
        priceMinor,
        isFree: priceMinor === 0,
        outcomes: course.outcomes,
        audience: course.audience,
        isFeatured: index < 3,
        enrollmentCount: course.learners,
        durationMinutesCache: durationMinutesTotal,
      },
    });

    const versionRow = await prisma.courseVersion.upsert({
      where: { courseId_version: { courseId: courseRow.id, version: 1 } },
      create: { courseId: courseRow.id, version: 1, publishedAt: new Date() },
      update: { publishedAt: new Date() },
    });

    if (courseRow.publishedVersionId !== versionRow.id) {
      await prisma.course.update({
        where: { id: courseRow.id },
        data: { publishedVersionId: versionRow.id },
      });
    }

    // Idempotent re-seed: drop and recreate this version's curriculum rather
    // than tracking a stable natural key per module/lesson.
    await prisma.module.deleteMany({ where: { courseVersionId: versionRow.id } });

    for (const [modulePosition, courseModule] of course.modules.entries()) {
      const moduleRow = await prisma.module.create({
        data: {
          courseVersionId: versionRow.id,
          position: modulePosition,
          title: courseModule.title,
        },
      });

      for (const [lessonIndex, lesson] of courseModule.lessons.entries()) {
        const type = LESSON_TYPE_CYCLE[lessonIndex % LESSON_TYPE_CYCLE.length] ?? "READING";
        await prisma.lesson.create({
          data: {
            moduleId: moduleRow.id,
            position: lessonIndex,
            title: lesson.title,
            type,
            durationMinutes: lessonDurationMinutes(lessonIndex),
            isPreview: modulePosition === 0 && lessonIndex === 0,
            isRequired: true,
            content: lessonContent(type, lesson.title),
          },
        });
      }
    }
  }
}

async function seedArticles(instructorUserIdBySlug: Map<string, string>): Promise<void> {
  for (const article of ARTICLES) {
    const authorId = instructorUserIdBySlug.get(article.authorSlug);
    const publishedAt = new Date(Date.now() - article.daysAgo * 24 * 60 * 60 * 1000);

    await prisma.article.upsert({
      where: { slug: article.slug },
      create: {
        slug: article.slug,
        title: article.title,
        excerpt: article.excerpt,
        bodyMdx: "Full article coming soon.",
        category: article.category,
        readMinutes: article.readMinutes,
        authorId,
        publishedAt,
      },
      update: {
        title: article.title,
        excerpt: article.excerpt,
        category: article.category,
        readMinutes: article.readMinutes,
        authorId,
        publishedAt,
      },
    });
  }
}

async function main(): Promise<void> {
  await prisma.healthCheck.upsert({
    where: { id: "seed-health-check" },
    create: { id: "seed-health-check", status: "ok" },
    update: { status: "ok", checkedAt: new Date() },
  });

  const categoryIdBySlug = await seedCategories();
  const instructorUserIdBySlug = await seedInstructors();
  await seedLearners();
  await seedCourses(categoryIdBySlug, instructorUserIdBySlug);
  await seedArticles(instructorUserIdBySlug);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => {
    void prisma.$disconnect();
  });
