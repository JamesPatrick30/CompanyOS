export enum Permission {
  ORGANIZATION_READ = 'organization:read',
  ORGANIZATION_UPDATE = 'organization:update',

  MEMBER_READ_OWN = 'member:read:own',
  MEMBER_READ = 'member:read',
  MEMBER_INVITE = 'member:invite',
  MEMBER_UPDATE = 'member:update',
  MEMBER_REMOVE = 'member:remove',
  MEMBER_UPDATE_ROLE = 'member:update:role',

  DEPARTMENT_READ = 'department:read',
  DEPARTMENT_CREATE = 'department:create',
  DEPARTMENT_UPDATE = 'department:update',
  DEPARTMENT_DELETE = 'department:delete',

  INVITATION_CREATE = 'invitation:create',
  INVITATION_READ = 'invitation:read',
  INVITATION_UPDATE = 'invitation:update',
  INVITATION_DELETE = 'invitation:delete',
}