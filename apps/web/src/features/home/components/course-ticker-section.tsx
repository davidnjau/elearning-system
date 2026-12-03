import { Sprout } from "lucide-react";

/// Decorative marquee of real topics taught across the catalogue — not a
/// literal 1:1 list of course titles, just representative skill/topic words
/// drawn from them (Climate-Smart Farming, Water-Wise Irrigation, Market
/// Your Business, Community Recycling, Composting Starter Kit, etc.).
const TOPICS = [
  "Climate-smart farming",
  "Water-wise irrigation",
  "Marketing",
  "Business finance",
  "Community recycling",
  "Composting",
  "Climate resilience",
  "Soil health",
];

export function CourseTickerSection() {
  const items = [...TOPICS, ...TOPICS];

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
