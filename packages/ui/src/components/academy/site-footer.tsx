import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useId, useState, type SubmitEvent } from "react";

import { Button } from "../ui/button.js";
import { Input } from "../ui/input.js";

import { BrandMark } from "./brand-mark.js";

export interface SiteFooterProps {
  /** Must resolve (not throw) — the caller is responsible for its own error toast. */
  onNewsletterSubmit: (email: string) => Promise<void>;
  platformName?: string;
  platformLogoUrl?: string | null;
}

export function SiteFooter({ onNewsletterSubmit, platformName, platformLogoUrl }: SiteFooterProps) {
  const emailInputId = useId();
  const [pending, setPending] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    if (typeof email !== "string" || email.length === 0) return;

    setPending(true);
    void onNewsletterSubmit(email).then(() => {
      setPending(false);
      form.reset();
    });
  }

  return (
    <footer className="site-footer">
      <div className="footer-top wrap">
        <div className="footer-brand-block">
          <Link to="/" className="brand-mark">
            <BrandMark name={platformName} logoUrl={platformLogoUrl} />
          </Link>
          <p>Practical learning for people moving their communities forward.</p>
        </div>
        <div className="footer-links">
          <strong>Learn</strong>
          <Link to="/courses">Explore courses</Link>
          <Link to="/instructors">Meet the experts</Link>
        </div>
        <div className="footer-links">
          <strong>Academy</strong>
          <a href="/#our-story">Our approach</a>
          <a href="mailto:hello@centop.example">Get in touch</a>
          <a href="mailto:partners@centop.example">Partner with us</a>
        </div>
        <div className="footer-newsletter">
          <strong>A little learning in your inbox.</strong>
          <p>Thoughtful notes for your next idea.</p>
          <form onSubmit={handleSubmit}>
            <label htmlFor={emailInputId} className="sr-only">
              Email for newsletter
            </label>
            <Input
              id={emailInputId}
              name="email"
              type="email"
              placeholder="Your email address"
              required
              disabled={pending}
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Submit newsletter form"
              disabled={pending}
            >
              <ArrowRight size={17} />
            </Button>
          </form>
        </div>
      </div>
      <div className="footer-bottom wrap">
        <span>© 2026 {platformName ?? "CENTOP ACADEMY"}</span>
        <span>
          Made for curious minds across Africa <span aria-hidden="true">✳</span>
        </span>
      </div>
    </footer>
  );
}
