import { Permission } from '../interfaces/permission.enum';

export const ORGANIZATION_PERMISSIONS = {
  OWNER: Object.values(Permission),

  ADMIN: [
    Permission.ORGANIZATION_READ,
    Permission.ORGANIZATION_UPDATE,
    Permission.MEMBER_READ,
    Permission.MEMBER_INVITE,
    Permission.MEMBER_UPDATE,
    Permission.DEPARTMENT_READ,
    Permission.DEPARTMENT_CREATE,
    Permission.DEPARTMENT_UPDATE,
    Permission.MEMBER_UPDATE_ROLE,
  ],

  MEMBER: [
    Permission.MEMBER_READ_OWN,
    Permission.ORGANIZATION_READ,
    Permission.DEPARTMENT_READ,
  ]
} as const;