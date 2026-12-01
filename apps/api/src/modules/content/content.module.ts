import { Module } from "@nestjs/common";

import { CatalogModule } from "../catalog/catalog.module.js";
import { InstructorsModule } from "../instructors/instructors.module.js";

import { HomeController } from "./controllers/home.controller.js";
import { NewsletterController } from "./controllers/newsletter.controller.js";
import { ArticleRepository } from "./repositories/article.repository.js";
import { NewsletterRepository } from "./repositories/newsletter.repository.js";
import { StatsRepository } from "./repositories/stats.repository.js";
import { HomeService } from "./services/home.service.js";
import { NewsletterMailerService } from "./services/newsletter-mailer.service.js";
import { NewsletterService } from "./services/newsletter.service.js";

@Module({
  imports: [CatalogModule, InstructorsModule],
  controllers: [HomeController, NewsletterController],
  providers: [
    HomeService,
    StatsRepository,
    ArticleRepository,
    NewsletterService,
    NewsletterMailerService,
    NewsletterRepository,
  ],
})
export class ContentModule {}
