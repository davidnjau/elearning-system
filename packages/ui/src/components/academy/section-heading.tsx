import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export function SectionHeading({
  eyebrow,
  title,
  copy,
  href,
  linkText,
}: {
  eyebrow: string;
  title: string;
  copy?: string;
  href?: "/courses" | "/instructors";
  linkText?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        {copy && <p>{copy}</p>}
      </div>
      {href && (
        <Link to={href} className="text-link">
          {linkText ?? "Explore all courses"}
          <ArrowUpRight size={16} />
        </Link>
      )}
    </div>
  );
}
