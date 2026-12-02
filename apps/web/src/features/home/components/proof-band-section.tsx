import type { HomeStats } from "@centop/contracts";
import { Check, Compass, Globe2, UsersRound } from "lucide-react";

export function ProofBandSection({ stats }: { stats: HomeStats }) {
  return (
    <section className="proof-band" aria-label="Academy statistics">
      <div className="wrap proof-inner">
        <div className="proof-intro">
          <span className="eyebrow">The bigger picture</span>
          <p>A little learning can open a lot of doors.</p>
        </div>
        <div className="proof-metric">
          <span className="metric-icon">
            <UsersRound size={18} />
          </span>
          <strong>{stats.learners.toLocaleString("en-KE")}</strong>
          <small>Learners</small>
        </div>
        <div className="proof-metric">
          <span className="metric-icon metric-icon-gold">
            <Compass size={18} />
          </span>
          <strong>{stats.publishedCourses.toLocaleString("en-KE")}</strong>
          <small>Courses</small>
        </div>
        <div className="proof-metric">
          <span className="metric-icon metric-icon-coral">
            <Check size={18} />
          </span>
          <strong>{stats.certificates.toLocaleString("en-KE")}</strong>
          <small>Certificates</small>
        </div>
        <div className="proof-metric">
          <span className="metric-icon metric-icon-blue">
            <Globe2 size={18} />
          </span>
          <strong>{stats.countries.toLocaleString("en-KE")}</strong>
          <small>Countries</small>
        </div>
      </div>
    </section>
  );
}
