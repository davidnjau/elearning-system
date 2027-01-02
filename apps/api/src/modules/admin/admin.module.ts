import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { AdminCoursesController } from "./controllers/admin-courses.controller.js";
import { AdminDashboardController } from "./controllers/admin-dashboard.controller.js";
import { AdminFinanceController } from "./controllers/admin-finance.controller.js";
import { AdminInstructorsController } from "./controllers/admin-instructors.controller.js";
import { AdminLearnersController } from "./controllers/admin-learners.controller.js";
import { AdminPartnersController } from "./controllers/admin-partners.controller.js";
import { InstructorInvitesController } from "./controllers/instructor-invites.controller.js";
import { MyInstructorController } from "./controllers/my-instructor.controller.js";
import { AdminCourseRepository } from "./repositories/admin-course.repository.js";
import { AdminDashboardRepository } from "./repositories/admin-dashboard.repository.js";
import { AdminFinanceRepository } from "./repositories/admin-finance.repository.js";
import { AdminInstructorRepository } from "./repositories/admin-instructor.repository.js";
import { AdminLearnerRepository } from "./repositories/admin-learner.repository.js";
import { InstructorAgreementRepository } from "./repositories/instructor-agreement.repository.js";
import { InstructorInviteRepository } from "./repositories/instructor-invite.repository.js";
import { PartnerRepository } from "./repositories/partner.repository.js";
import { AdminCoursesService } from "./services/admin-courses.service.js";
import { AdminDashboardService } from "./services/admin-dashboard.service.js";
import { AdminFinanceService } from "./services/admin-finance.service.js";
import { AdminInstructorsService } from "./services/admin-instructors.service.js";
import { AdminLearnersService } from "./services/admin-learners.service.js";
import { InstructorInviteMailerService } from "./services/instructor-invite-mailer.service.js";
import { InstructorInviteService } from "./services/instructor-invite.service.js";
import { PartnersService } from "./services/partners.service.js";

@Module({
  imports: [AuthModule, WhatsAppNotifyModule],
  controllers: [
    AdminInstructorsController,
    AdminPartnersController,
    InstructorInvitesController,
    MyInstructorController,
    AdminLearnersController,
    AdminCoursesController,
    AdminFinanceController,
    AdminDashboardController,
  ],
  providers: [
    AdminInstructorsService,
    PartnersService,
    InstructorInviteService,
    InstructorInviteMailerService,
    AdminInstructorRepository,
    PartnerRepository,
    InstructorInviteRepository,
    InstructorAgreementRepository,
    AdminLearnersService,
    AdminLearnerRepository,
    AdminCoursesService,
    AdminCourseRepository,
    AdminFinanceService,
    AdminFinanceRepository,
    AdminDashboardService,
    AdminDashboardRepository,
  ],
  exports: [PartnersService, PartnerRepository, InstructorInviteService],
})
export class AdminModule {}
