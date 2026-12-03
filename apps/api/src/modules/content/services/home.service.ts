import type { ArticleSummary, HomeResponse } from "@centop/contracts";
import { Injectable } from "@nestjs/common";

import { CatalogService } from "../../catalog/services/catalog.service.js";
import { InstructorsService } from "../../instructors/services/instructors.service.js";
import { ArticleRepository } from "../repositories/article.repository.js";
import { StatsRepository } from "../repositories/stats.repository.js";

const FEATURED_COURSE_LIMIT = 8;
const FEATURED_INSTRUCTOR_LIMIT = 3;
const LATEST_ARTICLE_LIMIT = 3;

@Injectable()
export class HomeService {
  constructor(
    private readonly statsRepository: StatsRepository,
    private readonly catalogService: CatalogService,
    private readonly instructorsService: InstructorsService,
    private readonly articleRepository: ArticleRepository,
  ) {}

  async getHome(): Promise<HomeResponse> {
    const [stats, featuredCourses, featuredInstructors, articles] = await Promise.all([
      this.statsRepository.getStats(),
      this.catalogService.featured(FEATURED_COURSE_LIMIT),
      this.instructorsService.featured(FEATURED_INSTRUCTOR_LIMIT),
      this.articleRepository.findLatestPublished(LATEST_ARTICLE_LIMIT),
    ]);

    return {
      stats,
      featuredCourses,
      featuredInstructors,
      latestArticles: articles.map((article) => this.toArticleSummary(article)),
      // Hidden, not faked — no /admin site-content exists yet (Phase 6).
      // The page itself hides these sections when empty. See CLAUDE.md.
      partners: [],
      testimonial: null,
    };
  }

  private toArticleSummary(article: {
    slug: string;
    title: string;
    excerpt: string;
    category: string;
    readMinutes: number;
    coverKey: string | null;
    publishedAt: Date | null;
  }): ArticleSummary {
    return {
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      category: article.category,
      readMinutes: article.readMinutes,
      coverKey: article.coverKey,
      publishedAt: article.publishedAt?.toISOString() ?? null,
    };
  }
}
