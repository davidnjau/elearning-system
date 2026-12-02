import type { EnrollResponse } from "@centop/contracts";
import { Injectable, NotFoundException } from "@nestjs/common";

import { CourseRepository } from "../../catalog/repositories/course.repository.js";
import { EnrollmentRepository } from "../repositories/enrollment.repository.js";

@Injectable()
export class EnrollmentService {
  constructor(
    private readonly enrollmentRepository: EnrollmentRepository,
    private readonly courseRepository: CourseRepository,
  ) {}

  async enroll(userId: string, courseSlug: string): Promise<EnrollResponse> {
    const course = await this.courseRepository.findPublishedBySlug(courseSlug);
    if (!course) {
      throw new NotFoundException(`Course "${courseSlug}" not found`);
    }

    const existing = await this.enrollmentRepository.findByUserAndCourse(userId, course.id);
    if (existing) {
      return { enrolled: true, alreadyEnrolled: true };
    }

    await this.enrollmentRepository.create(userId, course.id);
    return { enrolled: true, alreadyEnrolled: false };
  }
}
