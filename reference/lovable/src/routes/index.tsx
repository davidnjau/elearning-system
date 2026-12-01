import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, Check, Compass, Globe2, Sprout, UsersRound } from "lucide-react";
import heroWorkshop from "@/assets/academy-workshop.jpg";
import { Button } from "@/components/ui/button";
import { CourseCard, PageFrame, SectionHeading, SampleBadge } from "@/components/academy-ui";
import { articles, courses, instructors } from "@/lib/academy-data";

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
  component: HomePage,
});

function HomePage() {
  return (
    <PageFrame>
      <section className="home-hero wrap">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span className="eyebrow-spark">✳</span> A learning home for changemakers{" "}
            <span className="hero-sample-label">Sample preview</span>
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
              <span>AW</span>
              <span>NO</span>
              <span>TM</span>
              <span>+</span>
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
              src={heroWorkshop}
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
          <span className="hero-image-credit">A sample learning moment · East Africa</span>
        </div>
      </section>

      <section className="proof-band" aria-label="Illustrative academy statistics">
        <div className="wrap proof-inner">
          <div className="proof-intro">
            <span className="eyebrow">The bigger picture</span>
            <p>A little learning can open a lot of doors.</p>
            <span className="proof-sample">Illustrative sample numbers</span>
          </div>
          <div className="proof-metric">
            <span className="metric-icon">
              <UsersRound size={18} />
            </span>
            <strong>
              2,400<span>+</span>
            </strong>
            <small>Learners</small>
          </div>
          <div className="proof-metric">
            <span className="metric-icon metric-icon-gold">
              <Compass size={18} />
            </span>
            <strong>{courses.length.toString().padStart(2, "0")}</strong>
            <small>Courses</small>
          </div>
          <div className="proof-metric">
            <span className="metric-icon metric-icon-coral">
              <Check size={18} />
            </span>
            <strong>1,180</strong>
            <small>Certificates</small>
          </div>
          <div className="proof-metric">
            <span className="metric-icon metric-icon-blue">
              <Globe2 size={18} />
            </span>
            <strong>18</strong>
            <small>Countries</small>
          </div>
        </div>
      </section>

      <section className="section-pad wrap featured-section" id="courses">
        <SectionHeading
          eyebrow="Made for the work ahead"
          title="A course for your next chapter."
          copy="Build a useful skill, put it to work, and keep growing from there."
          href="/courses"
          linkText="All courses"
        />
        <div className="featured-grid">
          {courses.slice(0, 3).map((course) => (
            <CourseCard key={course.slug} course={course} featured />
          ))}
        </div>
        <div className="course-note">
          <span className="note-star">✳</span> Every course is created for curious people and the
          places they call home.
          <SampleBadge />
        </div>
      </section>

      <section className="story-band" id="our-story">
        <div className="wrap story-grid">
          <div className="story-art">
            <div className="story-image-inner">
              <img
                src={heroWorkshop}
                alt="Sample learners collaborating during a practical workshop."
                loading="lazy"
                width={1536}
                height={1024}
              />
              <span className="story-image-annotation">
                Learning looks different
                <br />
                when we learn together.
              </span>
            </div>
            <span className="story-doodle" aria-hidden="true">
              ✳
            </span>
            <span className="story-photo-label">A sample learning moment</span>
          </div>
          <div className="story-copy">
            <span className="eyebrow">Learning, with its feet on the ground</span>
            <h2>
              Knowledge has a way of <em>taking root.</em>
            </h2>
            <p>
              Good learning doesn't just fill a notebook. It gives you something useful to try,
              people to learn alongside, and the confidence to keep going.
            </p>
            <p>
              We bring real-world ideas to the people putting them to work — in a field, a team
              meeting, or that first brave business plan.
            </p>
            <Link to="/courses" className="story-link">
              Find your starting point <ArrowRight size={17} />
            </Link>
            <div className="story-signature">
              <span className="signature-stamp">
                <Sprout size={19} />
              </span>
              <span>
                <strong>Curiosity changes things.</strong>
                <small>Especially when it is shared.</small>
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-pad experts-section" id="experts">
        <div className="wrap">
          <SectionHeading
            eyebrow="Good company, great guides"
            title="Learn with people who get it."
            copy="Meet our sample instructor community — people who turn on-the-ground experience into thoughtful learning."
          />
          <div className="experts-grid">
            {instructors.slice(0, 3).map((person) => (
              <article className="expert-card" key={person.name}>
                <div className={`expert-avatar avatar-${person.color}`}>{person.initials}</div>
                <span className="expert-label">Sample instructor</span>
                <h3>{person.name}</h3>
                <p>{person.role}</p>
                <div className="expert-tags">
                  {person.expertise.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <Link to="/courses" className="experts-link">
            Meet your next great teacher <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="partners-band">
        <div className="wrap">
          <div className="partners-heading">
            <span className="eyebrow">Better, together</span>
            <p>Ideas grow when we share the ground.</p>
            <SampleBadge />
          </div>
          <div className="partner-logos" aria-label="Illustrative sample partners">
            <span className="partner-word partner-root">
              <Sprout size={18} /> root<span>work</span>
            </span>
            <span className="partner-word partner-field">
              fieldnotes<span className="partner-mark">✳</span>
            </span>
            <span className="partner-word partner-ground">
              ground<span>ed</span>
            </span>
            <span className="partner-word partner-common">
              common<span>place.</span>
            </span>
            <span className="partner-word partner-grow">
              grow<span>together</span>
            </span>
          </div>
          <span className="partner-disclaimer">
            Illustrative sample partner names — not real affiliations.
          </span>
        </div>
      </section>

      <section className="testimonial-band">
        <div className="wrap testimonial-wrap">
          <div className="testimonial-side">
            <span className="eyebrow">A note from the field</span>
            <h2>
              Learning is better when it <em>lands.</em>
            </h2>
            <p>
              Illustrative learner quote. Sample names and stories are shown for preview purposes
              only.
            </p>
            <span className="sample-asterisk">✳</span>
          </div>
          <blockquote className="testimonial-quote">
            <span className="quote-mark">“</span>
            <p>
              I left with a plan I could actually try the following week. That's when I knew the
              learning had really landed.
            </p>
            <div className="quote-person">
              <span className="expert-avatar avatar-peach">JM</span>
              <span>
                <strong>Sample learner · Joy M.</strong>
                <small>Community enterprise · Sample course learner</small>
              </span>
              <span className="quote-course">Sample story</span>
            </div>
            <div className="quote-pagination">
              <span className="quote-dot active" />
              <span className="quote-dot" />
              <span className="quote-dot" />
              <span className="quote-controls">
                <ArrowRight size={14} />
              </span>
            </div>
          </blockquote>
        </div>
      </section>

      <section className="section-pad insights-section" id="insights">
        <div className="wrap">
          <SectionHeading
            eyebrow="Field notes · sample articles"
            title="A few thoughts to take with you."
            copy="Ideas, stories, and useful questions from the wider learning community."
            linkText="More field notes"
            href="/courses"
          />
          <div className="article-grid">
            {articles.map((article, index) => (
              <article className="article-card" key={article.title}>
                <div className={`article-art article-art-${article.color}`}>
                  <span className="article-num">0{index + 1}</span>
                  <span className="article-art-stamp">
                    {index === 0 ? (
                      <Sprout size={28} />
                    ) : index === 1 ? (
                      <Compass size={27} />
                    ) : (
                      <UsersRound size={26} />
                    )}
                  </span>
                  <span className="article-leaf">✳</span>
                </div>
                <span className="article-kicker">{article.label}</span>
                <h3>{article.title}</h3>
                <div className="article-bottom">
                  <span>{article.read}</span>
                  <ArrowUpRight size={16} />
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="closing-cta">
        <div className="wrap closing-inner">
          <div className="closing-sun" aria-hidden="true">
            ✳
          </div>
          <span className="eyebrow">Your next chapter starts here</span>
          <h2>
            There's room to <em>grow.</em>
          </h2>
          <p>Come curious. Leave with something worth sharing.</p>
          <Button size="lg" className="closing-button" asChild>
            <Link to="/courses">
              Find your course <ArrowRight size={17} />
            </Link>
          </Button>
          <span className="closing-note">
            Free and paid sample courses · Made for learners everywhere
          </span>
        </div>
      </section>
    </PageFrame>
  );
}
