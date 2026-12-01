import type { Article } from "@centop/db";
import { Injectable } from "@nestjs/common";

import { PrismaService } from "../../../prisma/prisma.service.js";

@Injectable()
export class ArticleRepository {
  constructor(private readonly prisma: PrismaService) {}

  findLatestPublished(limit: number): Promise<Article[]> {
    return this.prisma.article.findMany({
      where: { publishedAt: { not: null } },
      orderBy: { publishedAt: "desc" },
      take: limit,
    });
  }
}
