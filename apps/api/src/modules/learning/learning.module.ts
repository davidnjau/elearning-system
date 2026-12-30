import { Module } from "@nestjs/common";

import { AuthModule } from "../auth/auth.module.js";
import { CatalogModule } from "../catalog/catalog.module.js";
import { WhatsAppNotifyModule } from "../whatsapp/whatsapp-notify.module.js";

import { DashboardController } from "./controllers/dashboard.controller.js";
import { EnrollmentController } from "./controllers/enrollment.controller.js";
import { GateController } from "./controllers/gate.controller.js";
import { LearnController } from "./controllers/learn.controller.js";
import { QuizController } from "./controllers/quiz.controller.js";
import { CertificateRequestRepository } from "./repositories/certificate-request.repository.js";
import { EnrollmentRepository } from "./repositories/enrollment.repository.js";
import { GateRepository } from "./repositories/gate.repository.js";
import { LessonLookupRepository } from "./repositories/lesson-lookup.repository.js";
import { LessonProgressRepository } from "./repositories/lesson-progress.repository.js";
import { QuizAttemptRepository } from "./repositories/quiz-attempt.repository.js";
import { QuizRepository } from "./repositories/quiz.repository.js";
import { UnlockRequestRepository } from "./repositories/unlock-request.repository.js";
import { ApprovalService } from "./services/approval.service.js";
import { CompletionService } from "./services/completion.service.js";
import { CourseOutlineService } from "./services/course-outline.service.js";
import { EnrollmentService } from "./services/enrollment.service.js";
import { GateService } from "./services/gate.service.js";
import { ProgressService } from "./services/progress.service.js";
import { QuizService } from "./services/quiz.service.js";

@Module({
  imports: [AuthModule, CatalogModule, WhatsAppNotifyModule],
  controllers: [
    EnrollmentController,
    LearnController,
    DashboardController,
    QuizController,
    GateController,
  ],
  providers: [
    EnrollmentService,
    CourseOutlineService,
    ProgressService,
    GateService,
    QuizService,
    ApprovalService,
    CompletionService,
    EnrollmentRepository,
    LessonProgressRepository,
    LessonLookupRepository,
    GateRepository,
    QuizRepository,
    QuizAttemptRepository,
    UnlockRequestRepository,
    CertificateRequestRepository,
  ],
  exports: [EnrollmentService, ProgressService, QuizService, EnrollmentRepository],
})
export class LearningModule {}
