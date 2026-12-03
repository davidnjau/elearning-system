import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export function ClosingCtaSection() {
  return (
    <section className="lp-closing-cta">
      <div className="wrap lp-closing-inner">
        <h2>
          There's room to <em>grow.</em>
        </h2>
        <p>Come curious. Leave with something worth sharing.</p>
        <Button size="lg" className="lp-closing-button" asChild>
          <Link to="/courses">
            Find your course <ArrowRight size={17} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
