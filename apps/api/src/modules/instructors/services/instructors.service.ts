import type { InstructorProfile, InstructorSummary } from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import { CatalogService } from "../../catalog/services/catalog.service.js";
import type { InstructorProfileWithCourseCount } from "../repositories/instructor.repository.js";
import { InstructorRepository } from "../repositories/instructor.repository.js";

@Injectable()
export class InstructorsService {
  constructor(
    private readonly instructorRepository: InstructorRepository,
    private readonly catalogService: CatalogService,
  ) {}

  async list(): Promise<InstructorSummary[]> {
    const instructors = await this.instructorRepository.listActive();
    return instructors.map((instructor) => this.toSummary(instructor));
  }

  async featured(limit: number): Promise<InstructorSummary[]> {
    const instructors = await this.instructorRepository.listFeatured(limit);
    return instructors.map((instructor) => this.toSummary(instructor));
  }

  async getBySlug(slug: string): Promise<InstructorProfile> {
    const instructor = await this.instructorRepository.findActiveBySlug(slug);
    if (!instructor) {
      throw new NotFoundException(`Instructor "${slug}" not found`);
    }

    const courses = await this.catalogService.coursesByInstructor(instructor.userId);

    return {
      ...this.toSummary(instructor),
      bio: instructor.bio,
      courses,
    };
  }

  private toSummary(instructor: InstructorProfileWithCourseCount): InstructorSummary {
    return {
      slug: instructor.slug,
      name: instructor.user.name,
      headline: instructor.headline,
      avatarUrl: instructor.user.avatarUrl,
      expertiseTags: instructor.expertiseTags,
      courseCount: instructor.user._count.coursesTaught,
    };
  }
}
