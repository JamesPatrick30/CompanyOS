import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import {
  PERMISSIONS_KEY,
  PermissionMetadata,
} from '../../common/decorators/permissions';

import { AuthSessionPayload } from '../interfaces/jwt-payload.interface';
import { PermissionResolverService } from '../../permissions/permission-resolver.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionResolver: PermissionResolverService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const metadata = this.reflector.getAllAndOverride<PermissionMetadata>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!metadata?.permissions.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    const user = request.user as AuthSessionPayload | undefined;

    console.log('PermissionsGuard: Checking permissions for user:', user?.userId, 'with metadata:', metadata);
    if (!user) {
      throw new ForbiddenException('Authentication required.');
    }

    const hasPermission = await this.permissionResolver.hasPermissions(
      user,
      metadata,
      request,
    );

    console.log('PermissionsGuard: User', user.userId, 'has permission:', hasPermission);
    if (!hasPermission) {
      throw new ForbiddenException('Insufficient permissions.');
    }

    return true;
  }
}
