import type { UserRoleType } from "@centop/db";
import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { ROLES_KEY } from "../decorators/roles.decorator.js";

import type { AuthenticatedRequest } from "./session.guard.js";

/// Must run after SessionGuard — reads `request.authUser` it populates.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // getAllAndOverride checks the handler first, falling back to the
    // controller class — @Roles(...) is applied at the class level here.
    const requiredRoles = this.reflector.getAllAndOverride<UserRoleType[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userRoles = request.authUser.roles.map((role) => role.role);
    const hasRole = requiredRoles.some((role) => userRoles.includes(role));
    if (!hasRole) {
      throw new ForbiddenException(`${requiredRoles.join(" or ")} only`);
    }
    return true;
  }
}
