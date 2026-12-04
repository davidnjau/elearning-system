import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";

import { AdminInstructorsController } from "./controllers/admin-instructors.controller.js";
import { AdminPartnersController } from "./controllers/admin-partners.controller.js";
import { InstructorInvitesController } from "./controllers/instructor-invites.controller.js";
import { MyInstructorController } from "./controllers/my-instructor.controller.js";
import { AdminInstructorRepository } from "./repositories/admin-instructor.repository.js";
import { InstructorAgreementRepository } from "./repositories/instructor-agreement.repository.js";
import { InstructorInviteRepository } from "./repositories/instructor-invite.repository.js";
import { PartnerRepository } from "./repositories/partner.repository.js";
import { AdminInstructorsService } from "./services/admin-instructors.service.js";
import { InstructorInviteMailerService } from "./services/instructor-invite-mailer.service.js";
import { InstructorInviteService } from "./services/instructor-invite.service.js";
import { PartnersService } from "./services/partners.service.js";

@Module({
  imports: [AuthModule],
  controllers: [
    AdminInstructorsController,
    AdminPartnersController,
    InstructorInvitesController,
    MyInstructorController,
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
  ],
})
export class AdminModule {}
