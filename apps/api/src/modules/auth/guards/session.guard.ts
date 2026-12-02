import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import type { FastifyRequest } from "fastify";

import type { UserWithRoles } from "../repositories/user-auth.repository.js";
import { AuthService } from "../services/auth.service.js";

export interface AuthenticatedRequest extends FastifyRequest {
  authUser: UserWithRoles;
  authToken: string;
}

function extractBearerToken(request: FastifyRequest): string | null {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) return null;
  return header.slice("Bearer ".length);
}

@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = extractBearerToken(request);
    if (!token) {
      throw new UnauthorizedException("Sign in required");
    }

    const user = await this.authService.resolveUser(token);
    if (!user) {
      throw new UnauthorizedException("Session expired or invalid");
    }

    request.authUser = user;
    request.authToken = token;
    return true;
  }
}
