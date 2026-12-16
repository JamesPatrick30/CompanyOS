import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { PERMISSIONS_KEY } from '../../common/decorators/permissions';
import { Permission } from '../interfaces/permission.enum';
import { AuthSessionPayload } from '../interfaces/jwt-payload.interface';

import { ORGANIZATION_PERMISSIONS } from '../map/role-permission';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions =
      this.reflector.getAllAndOverride<Permission[]>(
        PERMISSIONS_KEY,
        [
          context.getHandler(),
          context.getClass(),
        ],
      );

    // No permission requirements.
    if (!requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const user = request.user as AuthSessionPayload;

    if (!user) {
      return false;
    }

    const rolePermissions: readonly Permission[] =
      ORGANIZATION_PERMISSIONS[user.membership.role];

    return requiredPermissions.every((permission) =>
      rolePermissions.includes(permission),
    );
  }
}