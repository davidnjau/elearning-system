import { Sprout } from "lucide-react";

export function CourseTickerSection({ topics }: { topics: string[] }) {
  const items = [...topics, ...topics];

  return (
    <div className="lp-ticker" aria-hidden="true">
      <div className="lp-ticker-track">
        {items.map((topic, index) => (
          <span className="lp-ticker-item" key={index}>
            {topic}
            <Sprout size={14} className="lp-ticker-glyph" />
          </span>
        ))}
      </div>
    </div>
  );
}
