import { createParamDecorator, type ExecutionContext } from "@nestjs/common";

import type { AuthenticatedRequest } from "../guards/session.guard.js";
import type { UserWithRoles } from "../repositories/user-auth.repository.js";

/// Only valid behind SessionGuard — that's what populates `request.authUser`.
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): UserWithRoles => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.authUser;
  },
);
