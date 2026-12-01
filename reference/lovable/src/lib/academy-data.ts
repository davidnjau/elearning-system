import regenerativeImage from "@/assets/course-regenerative.jpg";
import businessImage from "@/assets/course-business.jpg";
import sustainabilityImage from "@/assets/course-sustainability.jpg";

export type Course = {
  slug: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  image: string;
  format: "Self-paced" | "Live" | "Hybrid";
  price: number;
  duration: string;
  durationHours: number;
  modules: number;
  lessons: number;
  level: "Introductory" | "Advanced";
  language: string;
  instructor: string;
  instructorRole: string;
  learners: string;
  certificate: string;
  assessment: string;
  skills: string[];
  audience: string;
  curriculum: { title: string; lessons: { title: string; time: string }[] }[];
};

const sharedCurriculum = (topics: string[][]) =>
  topics.map((lessons, index) => ({
    title:
      ["Start with the essentials", "Turn insight into action", "Plan your next step"][index] ??
      `Module ${index + 1}`,
    lessons: lessons.map((title, lessonIndex) => ({ title, time: `${8 + lessonIndex * 3} min` })),
  }));

export const courses: Course[] = [
  {
    slug: "climate-smart-farming",
    title: "Climate-Smart Farming for a Changing Season",
    category: "Agriculture",
    tagline: "Build more resilient farms from the ground up.",
    description:
      "Explore practical approaches to soil health, water stewardship and crop diversity. Learn how to adapt your growing plan to a changing climate using tools that make sense on the ground.",
    image: regenerativeImage,
    format: "Self-paced",
    price: 0,
    duration: "4 weeks",
    durationHours: 6,
    modules: 4,
    lessons: 16,
    level: "Introductory",
    language: "English",
    instructor: "Amina Wekesa",
    instructorRole: "Sample agronomist & learning facilitator",
    learners: "1.2k",
    certificate: "Certificate of completion",
    assessment: "Field action plan",
    skills: [
      "Assess soil health and build an improvement plan",
      "Compare water-wise growing approaches",
      "Choose crop diversity strategies for local conditions",
      "Create a seasonal resilience action plan",
    ],
    audience:
      "Smallholder farming teams, agricultural extension professionals, and anyone ready to explore climate resilience in agriculture.",
    curriculum: sharedCurriculum([
      ["The changing season", "Climate signals on the farm", "Your starting point"],
      ["Living soils", "Cover, compost and crop rotation", "A soil action plan"],
      ["Every drop counts", "Water-smart choices", "Designing for your context"],
      ["Put it into practice", "Share your farm plan", "A next-season checklist"],
    ]),
  },
  {
    slug: "small-business-finance",
    title: "Small Business Finance, Step by Step",
    category: "Business skills",
    tagline: "Make confident decisions with the numbers you have.",
    description:
      "Build a friendly, practical relationship with your business finances. Learn to map income and costs, understand cash flow, and make a budget you can actually use.",
    image: businessImage,
    format: "Self-paced",
    price: 3600,
    duration: "3 weeks",
    durationHours: 5,
    modules: 3,
    lessons: 12,
    level: "Introductory",
    language: "English",
    instructor: "Nia Okafor",
    instructorRole: "Sample small-business finance coach",
    learners: "860",
    certificate: "Certificate of completion",
    assessment: "Cash-flow worksheet",
    skills: [
      "Sort business income and costs",
      "Read a simple cash-flow forecast",
      "Build a realistic operating budget",
      "Set your next financial priority",
    ],
    audience:
      "Early-stage founders, informal business owners and practical optimists who want more confidence in their money decisions.",
    curriculum: sharedCurriculum([
      ["Your money map", "Find the numbers that matter", "Costs and pricing basics"],
      ["Cash flow, made clear", "Plan for the quiet months", "A cash-flow snapshot"],
      ["Budget with intention", "Set a business goal", "A useful next step"],
    ]),
  },
  {
    slug: "community-recycling",
    title: "Start a Community Recycling Initiative",
    category: "Sustainability",
    tagline: "Turn a local waste challenge into a shared opportunity.",
    description:
      "Learn how to map a neighbourhood waste challenge, bring local partners into the conversation, and shape a small recycling pilot grounded in the community.",
    image: sustainabilityImage,
    format: "Hybrid",
    price: 5500,
    duration: "5 weeks",
    durationHours: 8,
    modules: 4,
    lessons: 18,
    level: "Introductory",
    language: "English",
    instructor: "Tendai Moyo",
    instructorRole: "Sample circular-economy trainer",
    learners: "690",
    certificate: "Certificate of completion",
    assessment: "Community pilot outline",
    skills: [
      "Map a local material journey",
      "Identify community partners and shared goals",
      "Choose a manageable pilot to test",
      "Plan a thoughtful way to learn and improve",
    ],
    audience:
      "Community organizers, local environmental groups, educators and teams building practical sustainability projects.",
    curriculum: sharedCurriculum([
      ["See the system", "Materials in your neighbourhood", "Who is already involved?"],
      ["Learn with the community", "Ask better questions", "A shared goal"],
      ["Design a small pilot", "Make it work locally", "Your first measure of progress"],
      ["Keep the momentum", "Tell your story", "What's next?"],
    ]),
  },
  {
    slug: "water-wise-irrigation",
    title: "Water-Wise Irrigation for Small Farms",
    category: "Agriculture",
    tagline: "Use water thoughtfully, without overcomplicating your plan.",
    description:
      "Compare practical irrigation options and learn how to plan water use around local crops, soils, seasons and available resources.",
    image: regenerativeImage,
    format: "Live",
    price: 4500,
    duration: "2 weeks",
    durationHours: 4,
    modules: 3,
    lessons: 10,
    level: "Advanced",
    language: "English",
    instructor: "Sample Nuru Kamau",
    instructorRole: "Sample irrigation learning specialist",
    learners: "540",
    certificate: "Certificate of completion",
    assessment: "Irrigation plan",
    skills: [
      "Estimate a crop's water needs",
      "Compare irrigation approaches",
      "Notice common water losses",
      "Draft a context-specific irrigation plan",
    ],
    audience:
      "Agricultural advisors and growers looking for a practical next step in water management.",
    curriculum: sharedCurriculum([
      ["Know your water context", "Crop and soil needs", "A simple water audit"],
      ["Compare your options", "Plan a system", "Common maintenance checks"],
      ["Water with intention", "Build your irrigation plan", "Share and refine"],
    ]),
  },
  {
    slug: "marketing-with-your-phone",
    title: "Market Your Business with Your Phone",
    category: "Business skills",
    tagline: "Create clear messages with the tools already in your hand.",
    description:
      "Develop a straightforward digital marketing habit. Find the right words for your business, plan approachable content and learn to read the signals your customers share.",
    image: businessImage,
    format: "Self-paced",
    price: 2900,
    duration: "2 weeks",
    durationHours: 3,
    modules: 3,
    lessons: 9,
    level: "Introductory",
    language: "English",
    instructor: "Sample Chika Mensah",
    instructorRole: "Sample digital-marketing trainer",
    learners: "1.1k",
    certificate: "Certificate of completion",
    assessment: "One-week content plan",
    skills: [
      "Explain what makes your business distinct",
      "Write a clear, useful customer message",
      "Plan simple content for a week",
      "Learn from customer responses",
    ],
    audience:
      "Founders and small teams who want to show up more consistently online without a complicated marketing stack.",
    curriculum: sharedCurriculum([
      ["Your story, simply", "Who you serve", "A clear business message"],
      ["Make it easy to see", "Photo and video basics", "A one-week content rhythm"],
      ["Learn from the signals", "Talk with your customers", "Your next-week plan"],
    ]),
  },
  {
    slug: "community-composting",
    title: "The Community Composting Starter Kit",
    category: "Sustainability",
    tagline: "Turn everyday food scraps into a shared resource.",
    description:
      "Discover the fundamentals of a small-scale composting project. Explore what belongs, who can help and how to keep a community compost pilot useful and welcoming.",
    image: sustainabilityImage,
    format: "Hybrid",
    price: 0,
    duration: "3 weeks",
    durationHours: 5,
    modules: 3,
    lessons: 12,
    level: "Introductory",
    language: "English",
    instructor: "Sample Zola Dlamini",
    instructorRole: "Sample community sustainability educator",
    learners: "770",
    certificate: "Certificate of completion",
    assessment: "Compost pilot checklist",
    skills: [
      "Identify compostable materials",
      "Choose a realistic starting setup",
      "Set out useful community roles",
      "Keep a composting pilot on track",
    ],
    audience:
      "Neighbourhood groups, schools, market teams and anyone curious about a simple circular-economy project.",
    curriculum: sharedCurriculum([
      ["Meet your materials", "What compost needs", "Choose your starting place"],
      ["Build the habit", "A small, steady routine", "Invite your community in"],
      ["Keep it healthy", "Notice and adjust", "Your starter checklist"],
    ]),
  },
];

export const instructors = [
  {
    name: "Amina Wekesa",
    role: "Sample agronomist & learning facilitator",
    expertise: ["Climate-smart agriculture", "Soil health"],
    initials: "AW",
    color: "coral",
  },
  {
    name: "Nia Okafor",
    role: "Sample small-business finance coach",
    expertise: ["Small business", "Financial confidence"],
    initials: "NO",
    color: "leaf",
  },
  {
    name: "Tendai Moyo",
    role: "Sample circular-economy trainer",
    expertise: ["Community projects", "Circular economy"],
    initials: "TM",
    color: "sky",
  },
  {
    name: "Sample Nuru Kamau",
    role: "Sample irrigation learning specialist",
    expertise: ["Water stewardship", "Farm planning"],
    initials: "NK",
    color: "gold",
  },
  {
    name: "Sample Chika Mensah",
    role: "Sample digital-marketing trainer",
    expertise: ["Digital storytelling", "Small business"],
    initials: "CM",
    color: "mauve",
  },
  {
    name: "Sample Zola Dlamini",
    role: "Sample community sustainability educator",
    expertise: ["Composting", "Community learning"],
    initials: "ZD",
    color: "teal",
  },
];

export const articles = [
  {
    label: "Field notes · Sample article",
    title: "What changes when learning starts with the land?",
    read: "6 min read",
    color: "sage",
  },
  {
    label: "Ideas · Sample article",
    title: "A clearer way to talk about small-business cash flow",
    read: "4 min read",
    color: "peach",
  },
  {
    label: "Community · Sample article",
    title: "The power of starting small, together",
    read: "5 min read",
    color: "blue",
  },
];

export function getCourse(slug: string) {
  return courses.find((course) => course.slug === slug);
}
