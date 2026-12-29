import { Button } from "@centop/ui";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { highlightText } from "../lib/highlight-text.js";

export function ClosingCtaSection({
  headline,
  headlineHighlight,
  copy,
  ctaLabel,
}: {
  headline: string;
  headlineHighlight: string;
  copy: string;
  ctaLabel: string;
}) {
  return (
    <section className="lp-closing-cta">
      <div className="wrap lp-closing-inner">
        <h2>{highlightText(headline, headlineHighlight)}</h2>
        <p>{copy}</p>
        <Button size="lg" className="lp-closing-button" asChild>
          <Link to="/courses">
            {ctaLabel} <ArrowRight size={17} />
          </Link>
        </Button>
      </div>
    </section>
  );
}
