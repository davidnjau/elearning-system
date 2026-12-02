import { createParamDecorator, type ExecutionContext } from "@nestjs/common";

import type { AuthenticatedRequest } from "../guards/session.guard.js";

/// Only valid behind SessionGuard — that's what populates `request.authToken`.
export const CurrentToken = createParamDecorator(
  (_data: unknown, context: ExecutionContext): string => {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.authToken;
  },
);
