import type { ArticleSummary, CourseSummary } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, BookOpen, Sparkles, Sprout, UsersRound } from "lucide-react";

import { formatDuration } from "../../../lib/format-duration.js";

function formatPrice(course: CourseSummary): string {
  if (course.isFree) return "Free course";
  return `KSh ${(course.priceMinor / 100).toLocaleString("en-KE")}`;
}

const CHIP_TONE: Record<string, string> = {
  agriculture: "lp-tone-sage",
  "business-skills": "lp-tone-peach",
  sustainability: "lp-tone-sky",
};

/// Each of the 3 floating cards flips between two faces, all grounded in
/// real data — see the home-page rebuild plan's card-mapping decision.
export function HeroSection({
  featuredCourses,
  latestArticles,
}: {
  featuredCourses: CourseSummary[];
  latestArticles: ArticleSummary[];
}) {
  const [c1, c2, c3, c4, c5] = featuredCourses;
  const [article] = latestArticles;

  return (
    <section className="lp-hero wrap">
      <div className="lp-blob lp-blob-a" aria-hidden="true" />
      <div className="lp-blob lp-blob-b" aria-hidden="true" />
      <div className="lp-hero-copy">
        <div className="lp-hero-eyebrow">
          <span className="lp-hero-dot" aria-hidden="true" />
          Online courses for changemakers across Africa
        </div>
        <h1>
          Learn practical skills that <em>grow</em> farms, businesses and communities.
        </h1>
        <p className="lp-hero-description">
          Centop Academy offers short, hands-on courses taught by people who do the work — learn at
          your own pace and earn a certificate.
        </p>
        <div className="lp-hero-actions">
          <Button size="lg" className="lp-btn-primary" asChild>
            <Link to="/courses">
              Browse courses <ArrowRight size={17} />
            </Link>
          </Button>
          <a className="lp-btn-outline" href="#how">
            How it works
          </a>
        </div>
      </div>
      <div className="lp-hero-visual">
        <div className="lp-orb">
          <Sprout size={48} aria-hidden="true" />
          <span className="lp-ring lp-ring-1" aria-hidden="true" />
          <span className="lp-ring lp-ring-2" aria-hidden="true" />
        </div>

        {c1 && c2 && (
          <div className="lp-float-card lp-fc-1">
            <div className="lp-flip">
              <div className="lp-face">
                <span className={`lp-chip ${CHIP_TONE[c1.category.slug] ?? "lp-tone-sage"}`}>
                  {c1.category.name}
                </span>
                <strong>{c1.title}</strong>
                <span className="lp-meta">
                  <BookOpen size={13} /> {c1.lessonCount} lessons ·{" "}
                  {formatDuration(c1.durationMinutes)}
                </span>
                <div className="lp-progress">
                  <i />
                </div>
              </div>
              <div className="lp-face lp-back">
                <span className={`lp-chip ${CHIP_TONE[c2.category.slug] ?? "lp-tone-sky"}`}>
                  {c2.category.name}
                </span>
                <strong>{c2.title}</strong>
                <span className="lp-meta">
                  <UsersRound size={13} /> {c2.enrollmentCount.toLocaleString("en-KE")} learners
                  enrolled
                </span>
              </div>
            </div>
          </div>
        )}

        {c3 && c4 && (
          <div className="lp-float-card lp-fc-2">
            <div className="lp-flip">
              <div className="lp-face">
                <span className={`lp-chip ${CHIP_TONE[c3.category.slug] ?? "lp-tone-peach"}`}>
                  {c3.category.name}
                </span>
                <strong>{c3.title}</strong>
                <span className="lp-meta">{formatPrice(c3)}</span>
              </div>
              <div className="lp-face lp-back">
                <span className={`lp-chip ${CHIP_TONE[c4.category.slug] ?? "lp-tone-sage"}`}>
                  {c4.category.name}
                </span>
                <strong>{c4.title}</strong>
                <span className="lp-meta">
                  <BookOpen size={13} /> {c4.lessonCount} lessons
                </span>
              </div>
            </div>
          </div>
        )}

        {c5 && article && (
          <div className="lp-float-card lp-fc-3">
            <div className="lp-flip">
              <div className="lp-face lp-row">
                <span className="lp-face-icon">
                  <Award size={16} />
                </span>
                <span>
                  <strong>Certificate earned</strong>
                  <small>{c5.title}</small>
                </span>
              </div>
              <div className="lp-face lp-back lp-row">
                <span className="lp-face-icon">
                  <Sparkles size={16} />
                </span>
                <span>
                  <strong>New lesson added</strong>
                  <small>{article.title}</small>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
