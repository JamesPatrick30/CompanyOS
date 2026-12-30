import { DepartmentRole, MembershipRole } from '@repo/database';
import { Permission } from './permission.enum';

export const ORGANIZATION_PERMISSIONS = {
  [MembershipRole.OWNER]: [
    Permission.ORGANIZATION_READ,
    Permission.ORGANIZATION_UPDATE,
    Permission.MEMBER_READ,
    Permission.MEMBER_INVITE,
    Permission.MEMBER_UPDATE,
    Permission.MEMBER_REMOVE,
    Permission.MEMBER_UPDATE_ROLE,
    Permission.DEPARTMENT_READ,
    Permission.DEPARTMENT_CREATE,
    Permission.DEPARTMENT_UPDATE,
    Permission.DEPARTMENT_DELETE,
    Permission.INVITATION_CREATE,
    Permission.INVITATION_READ,
    Permission.INVITATION_UPDATE,
    Permission.INVITATION_DELETE,
    Permission.PROJECT_CREATE,
    Permission.PROJECT_READ_ALL,
    Permission.PROJECT_UPDATE,
    Permission.PROJECT_DELETE,
    Permission.PROJECT_ARCHIVE,
    Permission.PROJECT_ASSIGN_MANAGER,
    Permission.PROJECT_MANAGE_MEMBERS,

    Permission.TASK_CREATE,
    Permission.TASK_READ,
    Permission.TASK_UPDATE,
    Permission.TASK_ASSIGN,
    Permission.TASK_UPDATE_STATUS,
    Permission.TASK_DELETE,
  ],

  [MembershipRole.ADMIN]: [
    Permission.ORGANIZATION_READ,
    Permission.MEMBER_READ,
    Permission.MEMBER_INVITE,
    Permission.DEPARTMENT_READ,
    Permission.DEPARTMENT_CREATE,
    Permission.DEPARTMENT_UPDATE,
    Permission.INVITATION_CREATE,
    Permission.INVITATION_READ,
    Permission.PROJECT_CREATE,
    Permission.PROJECT_READ_ALL,
    Permission.PROJECT_UPDATE,
    Permission.PROJECT_DELETE,
    Permission.PROJECT_ARCHIVE,
    Permission.PROJECT_ASSIGN_MANAGER,
    Permission.PROJECT_MANAGE_MEMBERS,
    Permission.TASK_CREATE,
    Permission.TASK_READ,
    Permission.TASK_UPDATE,
    Permission.TASK_ASSIGN,
    Permission.TASK_UPDATE_STATUS,
    Permission.TASK_DELETE,
  ],

  [MembershipRole.MEMBER]: [
    Permission.ORGANIZATION_READ,
    Permission.MEMBER_READ_OWN,
    Permission.DEPARTMENT_READ,
  ],
} satisfies Record<MembershipRole, readonly Permission[]>;

export const DEPARTMENT_PERMISSIONS = {
  [DepartmentRole.MANAGER]: [
    Permission.DEPARTMENT_READ,
    Permission.DEPARTMENT_UPDATE,

    Permission.PROJECT_CREATE,
    Permission.PROJECT_READ,
    Permission.PROJECT_UPDATE,
    Permission.PROJECT_ARCHIVE,
    Permission.PROJECT_ASSIGN_MANAGER,
    Permission.PROJECT_MANAGE_MEMBERS,

    Permission.TASK_CREATE,
    Permission.TASK_READ,
    Permission.TASK_UPDATE,
    Permission.TASK_ASSIGN,
    Permission.TASK_UPDATE_STATUS,
    Permission.TASK_DELETE,

    Permission.PROJECT_COMMENT_CREATE,
  ],

  [DepartmentRole.LEAD]: [
    Permission.DEPARTMENT_READ,

    Permission.PROJECT_CREATE,
    Permission.PROJECT_READ,
    Permission.PROJECT_UPDATE,

    Permission.TASK_CREATE,
    Permission.TASK_READ,
    Permission.TASK_UPDATE,
    Permission.TASK_ASSIGN,
    Permission.TASK_UPDATE_STATUS,
    Permission.TASK_DELETE,

    Permission.PROJECT_COMMENT_CREATE,
  ],

  [DepartmentRole.MEMBER]: [
    Permission.DEPARTMENT_READ,

    Permission.PROJECT_READ,
    Permission.TASK_READ,
    Permission.TASK_UPDATE_STATUS,

    Permission.PROJECT_COMMENT_CREATE,
  ],
} satisfies Record<DepartmentRole, readonly Permission[]>;
