import { Module } from "@nestjs/common";

import { CatalogModule } from "../catalog/catalog.module.js";

import { InstructorsController } from "./controllers/instructors.controller.js";
import { InstructorRepository } from "./repositories/instructor.repository.js";
import { InstructorsService } from "./services/instructors.service.js";

@Module({
  imports: [CatalogModule],
  controllers: [InstructorsController],
  providers: [InstructorsService, InstructorRepository],
  exports: [InstructorsService],
})
export class InstructorsModule {}
