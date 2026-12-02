import { Module } from "@nestjs/common";

import { CatalogController } from "./controllers/catalog.controller.js";
import { CategoryRepository } from "./repositories/category.repository.js";
import { CourseRepository } from "./repositories/course.repository.js";
import { CatalogService } from "./services/catalog.service.js";

@Module({
  controllers: [CatalogController],
  providers: [CatalogService, CourseRepository, CategoryRepository],
  exports: [CatalogService, CategoryRepository, CourseRepository],
})
export class CatalogModule {}
