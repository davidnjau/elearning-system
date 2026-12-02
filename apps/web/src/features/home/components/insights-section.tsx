import type { ArticleSummary } from "@centop/contracts";
import { SectionHeading } from "@centop/ui";
import { ArrowUpRight, Compass, Sprout, UsersRound } from "lucide-react";

const ART_ICONS = [Sprout, Compass, UsersRound];
const ART_COLORS = ["sage", "peach", "blue"];

export function InsightsSection({ articles }: { articles: ArticleSummary[] }) {
  return (
    <section className="section-pad insights-section" id="insights">
      <div className="wrap">
        <SectionHeading
          eyebrow="Field notes"
          title="A few thoughts to take with you."
          copy="Ideas, stories, and useful questions from the wider learning community."
        />
        <div className="article-grid">
          {articles.map((article, index) => {
            const Icon = ART_ICONS[index % ART_ICONS.length] ?? Sprout;
            const color = ART_COLORS[index % ART_COLORS.length] ?? "sage";
            return (
              <article className="article-card" key={article.slug}>
                <div className={`article-art article-art-${color}`}>
                  <span className="article-num">{`0${String(index + 1)}`}</span>
                  <span className="article-art-stamp">
                    <Icon size={27} />
                  </span>
                  <span className="article-leaf">✳</span>
                </div>
                <span className="article-kicker">{article.category}</span>
                <h3>{article.title}</h3>
                <div className="article-bottom">
                  <span>{`${String(article.readMinutes)} min read`}</span>
                  <ArrowUpRight size={16} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
