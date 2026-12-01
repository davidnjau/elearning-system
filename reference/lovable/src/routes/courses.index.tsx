import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownWideNarrow, Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CourseCard, PageFrame, SampleBadge } from "@/components/academy-ui";
import { courses } from "@/lib/academy-data";

export const Route = createFileRoute("/courses/")({
  head: () => ({
    meta: [
      { title: "Explore courses · CENTOP ACADEMY" },
      {
        name: "description",
        content:
          "Browse sample courses in agriculture, sustainability, and business skills from CENTOP ACADEMY.",
      },
      { property: "og:title", content: "Explore courses · CENTOP ACADEMY" },
      {
        property: "og:description",
        content: "Find practical, people-powered courses for your next chapter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CatalogPage,
});

function CatalogPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All learning paths");
  const [format, setFormat] = useState("Any format");
  const [price, setPrice] = useState("Any price");
  const [level, setLevel] = useState("Any level");
  const [language, setLanguage] = useState("Any language");
  const [duration, setDuration] = useState("Any duration");

  const filteredCourses = useMemo(
    () =>
      courses.filter((course) => {
        const queryMatch =
          `${course.title} ${course.category} ${course.tagline} ${course.instructor}`
            .toLowerCase()
            .includes(search.toLowerCase().trim());
        const categoryMatch = category === "All learning paths" || course.category === category;
        const formatMatch = format === "Any format" || course.format === format;
        const priceMatch =
          price === "Any price" || (price === "Free" ? course.price === 0 : course.price > 0);
        const levelMatch = level === "Any level" || course.level === level;
        const languageMatch = language === "Any language" || course.language === language;
        const durationMatch =
          duration === "Any duration" ||
          (duration === "Under 4 hours"
            ? course.durationHours < 4
            : duration === "4–6 hours"
              ? course.durationHours >= 4 && course.durationHours <= 6
              : course.durationHours > 6);
        return (
          queryMatch &&
          categoryMatch &&
          formatMatch &&
          priceMatch &&
          levelMatch &&
          languageMatch &&
          durationMatch
        );
      }),
    [category, duration, format, language, level, price, search],
  );

  const hasFilters =
    search ||
    category !== "All learning paths" ||
    format !== "Any format" ||
    price !== "Any price" ||
    level !== "Any level" ||
    language !== "Any language" ||
    duration !== "Any duration";
  function clearFilters() {
    setSearch("");
    setCategory("All learning paths");
    setFormat("Any format");
    setPrice("Any price");
    setLevel("Any level");
    setLanguage("Any language");
    setDuration("Any duration");
  }

  return (
    <PageFrame>
      <section className="catalog-intro">
        <div className="wrap">
          <div className="catalog-intro-top">
            <div>
              <span className="eyebrow">A place to begin</span>
              <h1>
                Find your <em>next thing.</em>
              </h1>
              <p>Useful learning for the ideas you're ready to grow.</p>
            </div>
            <SampleBadge />
          </div>
          <div className="catalog-search-wrap">
            <Search size={19} />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="What would you like to learn?"
              aria-label="Search courses"
            />
            <span className="search-hint">Try “farming” or “business”</span>
          </div>
          <div className="catalog-feature-strip">
            <span className="catalog-feature-icon">
              <SlidersHorizontal size={16} />
            </span>
            <span>
              <strong>All paths, one place.</strong> Agriculture, sustainability, and business
              skills, in good company.
            </span>
            <span className="catalog-feature-sample">Sample course catalogue</span>
          </div>
        </div>
      </section>
      <section className="catalog-content wrap">
        <aside className="catalog-sidebar">
          <div className="filters-title">
            <span>
              <SlidersHorizontal size={17} /> Find your fit
            </span>
            {hasFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear <X size={14} />
              </Button>
            )}
          </div>
          <label className="filter-label" htmlFor="category-filter">
            Learning path
          </label>
          <select
            id="category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option>All learning paths</option>
            <option>Agriculture</option>
            <option>Sustainability</option>
            <option>Business skills</option>
          </select>
          <label className="filter-label" htmlFor="format-filter">
            How you'd like to learn
          </label>
          <select
            id="format-filter"
            value={format}
            onChange={(event) => setFormat(event.target.value)}
          >
            <option>Any format</option>
            <option>Self-paced</option>
            <option>Live</option>
            <option>Hybrid</option>
          </select>
          <label className="filter-label" htmlFor="price-filter">
            Course fee
          </label>
          <select
            id="price-filter"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
          >
            <option>Any price</option>
            <option>Free</option>
            <option>Paid</option>
          </select>
          <label className="filter-label" htmlFor="level-filter">
            Experience level
          </label>
          <select
            id="level-filter"
            value={level}
            onChange={(event) => setLevel(event.target.value)}
          >
            <option>Any level</option>
            <option>Introductory</option>
            <option>Advanced</option>
          </select>
          <label className="filter-label" htmlFor="language-filter">
            Language
          </label>
          <select
            id="language-filter"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option>Any language</option>
            <option>English</option>
          </select>
          <label className="filter-label" htmlFor="duration-filter">
            Learning time
          </label>
          <select
            id="duration-filter"
            value={duration}
            onChange={(event) => setDuration(event.target.value)}
          >
            <option>Any duration</option>
            <option>Under 4 hours</option>
            <option>4–6 hours</option>
            <option>Over 6 hours</option>
          </select>
          <div className="filter-help">
            <span className="filter-help-icon">
              <ArrowDownWideNarrow size={15} />
            </span>
            <span>Find something that fits your day. Your learning pace is yours.</span>
          </div>
        </aside>
        <div className="catalog-results">
          <div className="catalog-results-head">
            <div>
              <span className="eyebrow">Sample learning library</span>
              <h2>
                {filteredCourses.length === courses.length
                  ? "A little something for everyone."
                  : `Your ${filteredCourses.length === 1 ? "match" : "matches"} is here.`}
              </h2>
            </div>
            <span className="results-count">
              {filteredCourses.length} {filteredCourses.length === 1 ? "course" : "courses"} to
              explore
            </span>
          </div>
          {filteredCourses.length ? (
            <div className="catalog-grid">
              {filteredCourses.map((course) => (
                <CourseCard key={course.slug} course={course} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-state-icon">
                <Search size={22} />
              </span>
              <h3>No exact matches this time.</h3>
              <p>Try another word or open up one of your filters.</p>
              <Button variant="outline" onClick={clearFilters}>
                Clear filters <X size={14} />
              </Button>
            </div>
          )}
        </div>
      </section>
    </PageFrame>
  );
}
