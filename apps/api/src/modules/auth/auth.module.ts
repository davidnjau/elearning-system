import { Module } from "@nestjs/common";

import { AuthController } from "./controllers/auth.controller.js";
import { RolesGuard } from "./guards/roles.guard.js";
import { SessionGuard } from "./guards/session.guard.js";
import { PasswordResetRepository } from "./repositories/password-reset.repository.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { UserAuthRepository } from "./repositories/user-auth.repository.js";
import { AuthService } from "./services/auth.service.js";
import { PasswordResetMailerService } from "./services/password-reset-mailer.service.js";
import { PasswordResetService } from "./services/password-reset.service.js";

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    UserAuthRepository,
    SessionRepository,
    SessionGuard,
    RolesGuard,
    PasswordResetService,
    PasswordResetRepository,
    PasswordResetMailerService,
  ],
  exports: [AuthService, UserAuthRepository, SessionGuard, RolesGuard, PasswordResetService],
})
export class AuthModule {}
