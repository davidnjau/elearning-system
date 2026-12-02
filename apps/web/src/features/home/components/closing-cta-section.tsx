import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function ClosingCtaSection() {
  return (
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
        <span className="closing-note">Free and paid courses · Made for learners everywhere</span>
      </div>
    </section>
  );
}
