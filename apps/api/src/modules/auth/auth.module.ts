import { Module } from "@nestjs/common";

import { AuthController } from "./controllers/auth.controller.js";
import { RolesGuard } from "./guards/roles.guard.js";
import { SessionGuard } from "./guards/session.guard.js";
import { SessionRepository } from "./repositories/session.repository.js";
import { UserAuthRepository } from "./repositories/user-auth.repository.js";
import { AuthService } from "./services/auth.service.js";

@Module({
  controllers: [AuthController],
  providers: [AuthService, UserAuthRepository, SessionRepository, SessionGuard, RolesGuard],
  exports: [AuthService, UserAuthRepository, SessionGuard, RolesGuard],
})
export class AuthModule {}
