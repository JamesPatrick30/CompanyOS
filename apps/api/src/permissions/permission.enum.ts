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

  // Project
  PROJECT_CREATE = 'project:create',
  PROJECT_READ = 'project:read',
  PROJECT_READ_ALL = 'project:read_all',
  PROJECT_UPDATE = 'project:update',
  PROJECT_DELETE = 'project:delete',
  PROJECT_ARCHIVE = 'project:archive',

  // Project management
  PROJECT_ASSIGN_MANAGER = 'project:assign_manager',
  PROJECT_MANAGE_MEMBERS = 'project:manage_members',

  // Tasks
  TASK_CREATE = 'task:create',
  TASK_READ = 'task:read',
  TASK_UPDATE = 'task:update',
  TASK_DELETE = 'task:delete',
  TASK_ASSIGN = 'task:assign',
  TASK_UPDATE_STATUS = 'task:update_status',

  // Comments
  PROJECT_COMMENT_CREATE = 'project_comment:create',
  PROJECT_COMMENT_DELETE = 'project_comment:delete',
}
