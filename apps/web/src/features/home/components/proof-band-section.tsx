import type { HomeStats } from "@centop/contracts";
import { Award, BookOpen, Globe2, UsersRound } from "lucide-react";

export function ProofBandSection({ stats }: { stats: HomeStats }) {
  const metrics = [
    { icon: UsersRound, value: stats.learners, label: "Learners", suffix: "+" },
    { icon: BookOpen, value: stats.publishedCourses, label: "Courses", suffix: "" },
    { icon: Award, value: stats.certificates, label: "Certificates", suffix: "+" },
    { icon: Globe2, value: stats.countries, label: "Countries", suffix: "" },
  ];

  return (
    <section className="lp-stats-band" aria-label="Academy statistics">
      <div className="wrap lp-stats-grid">
        {metrics.map((metric) => (
          <div className="lp-stat" key={metric.label}>
            <metric.icon size={22} aria-hidden="true" />
            <strong>
              {metric.value.toLocaleString("en-KE")}
              {metric.suffix}
            </strong>
            <span>{metric.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
