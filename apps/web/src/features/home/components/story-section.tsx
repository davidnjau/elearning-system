import { Link } from "@tanstack/react-router";
import { ArrowRight, Sprout } from "lucide-react";

export function StorySection() {
  return (
    <section className="story-band" id="our-story">
      <div className="wrap story-grid">
        <div className="story-art">
          <div className="story-image-inner">
            <img
              src="/images/hero/academy-workshop.svg"
              alt="Learners collaborating during a practical workshop."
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
        </div>
        <div className="story-copy">
          <span className="eyebrow">Learning, with its feet on the ground</span>
          <h2>
            Knowledge has a way of <em>taking root.</em>
          </h2>
          <p>
            Good learning doesn't just fill a notebook. It gives you something useful to try, people
            to learn alongside, and the confidence to keep going.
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
  );
}
