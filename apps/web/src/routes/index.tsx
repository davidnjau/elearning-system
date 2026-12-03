import { createFileRoute } from "@tanstack/react-router";

import { AppPageFrame } from "../components/app-page-frame.js";
import { ClosingCtaSection } from "../features/home/components/closing-cta-section.js";
import { CourseTickerSection } from "../features/home/components/course-ticker-section.js";
import { ExpertsSection } from "../features/home/components/experts-section.js";
import { FeaturedCoursesSection } from "../features/home/components/featured-courses-section.js";
import { HeroSection } from "../features/home/components/hero-section.js";
import { HowItWorksSection } from "../features/home/components/how-it-works-section.js";
import { ProofBandSection } from "../features/home/components/proof-band-section.js";
import { homeQueryOptions, useHome } from "../features/home/hooks/use-home.js";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CENTOP ACADEMY — Learning for a changing Africa" },
      {
        name: "description",
        content:
          "Practical, people-powered online learning for agriculture, sustainability, and business professionals across Africa.",
      },
      { property: "og:title", content: "CENTOP ACADEMY — Learning for a changing Africa" },
      {
        property: "og:description",
        content: "Practical, people-powered learning for people moving their communities forward.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.query({ ...homeQueryOptions, staleTime: "static" }),
  component: HomePage,
});

function HomePage() {
  const { data: home } = useHome();

  return (
    <AppPageFrame>
      <HeroSection featuredCourses={home.featuredCourses} latestArticles={home.latestArticles} />
      <CourseTickerSection />
      <FeaturedCoursesSection courses={home.featuredCourses} />
      <HowItWorksSection />
      <ProofBandSection stats={home.stats} />
      <ExpertsSection instructors={home.featuredInstructors} />
      <ClosingCtaSection />
    </AppPageFrame>
  );
}
