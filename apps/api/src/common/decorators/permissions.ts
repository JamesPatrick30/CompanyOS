import { SetMetadata } from '@nestjs/common';
import { Permission } from '../../permissions/permission.enum';

export const PERMISSIONS_KEY = 'permissions';

export enum PermissionScope {
  ORGANIZATION = 'ORGANIZATION',
  DEPARTMENT = 'DEPARTMENT',
  ORGANIZATION_OR_DEPARTMENT = 'ORGANIZATION_OR_DEPARTMENT',
}

export interface PermissionMetadata {
  scope: PermissionScope;
  permissions: Permission[];
}

export const RequirePermissions = (
  scope: PermissionScope,
  ...permissions: Permission[]
) =>
  SetMetadata(PERMISSIONS_KEY, {
    scope,
    permissions,
  } satisfies PermissionMetadata);
