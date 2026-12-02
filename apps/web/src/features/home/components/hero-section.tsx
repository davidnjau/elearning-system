import type { InstructorSummary } from "@centop/contracts";
import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Sprout } from "lucide-react";

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function HeroSection({ featuredInstructors }: { featuredInstructors: InstructorSummary[] }) {
  const shown = featuredInstructors.slice(0, 3);
  const hasMore = featuredInstructors.length > shown.length;

  return (
    <section className="home-hero wrap">
      <div className="hero-copy">
        <div className="hero-eyebrow">
          <span className="eyebrow-spark">✳</span> A learning home for changemakers
        </div>
        <h1>
          Good ideas
          <br />
          grow <em>everywhere.</em>
        </h1>
        <p className="hero-description">
          Practical learning for people shaping a more sustainable, thriving Africa.
        </p>
        <div className="hero-actions">
          <Button size="lg" className="hero-primary" asChild>
            <Link to="/courses">
              Explore courses <ArrowRight size={17} />
            </Link>
          </Button>
          <a className="hero-secondary" href="#our-story">
            <span className="play-circle">
              <ArrowRight size={14} />
            </span>{" "}
            Get to know us
          </a>
        </div>
        <div className="hero-social">
          <div className="avatar-stack" aria-hidden="true">
            {shown.map((instructor) => (
              <span key={instructor.slug}>{initials(instructor.name)}</span>
            ))}
            {hasMore && <span>+</span>}
          </div>
          <div>
            <strong>Made for people making a difference</strong>
            <span>Thoughtful learning. Rooted in real life.</span>
          </div>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-photo-frame">
          <img
            src="/images/hero/academy-workshop.svg"
            alt="A facilitator shares ideas with colleagues at a community learning workshop."
            width={1536}
            height={1024}
            fetchPriority="high"
          />
        </div>
        <div className="hero-photo-note">
          <span className="hero-note-icon">
            <Sprout size={19} />
          </span>
          <span>
            <strong>Learning, rooted in place</strong>
            <small>Growing ideas across the continent</small>
          </span>
          <ArrowUpRight size={17} className="note-arrow" />
        </div>
        <div className="hero-sticker" aria-hidden="true">
          <span>
            Learn
            <br />
            with
            <br />
            <em>purpose</em>
          </span>
          <span className="sticker-spark">✳</span>
        </div>
      </div>
    </section>
  );
}
