import {
  ProjectStatus,
  ProjectVisibility,
  TaskPriority,
  TaskStatus,
} from '@repo/database';
export interface CreateProjectRequest {
  name: string;
  description?: string;
  departmentId: string;
  startDate?: Date;
  dueDate?: Date;
  visibility: ProjectVisibility;
}

export interface GetTasksCommentsResponse {
  id: string;
  taskId: string;
  content: string;
  authorMembershipId: string;
  createdAt: string;
  updatedAt: string;
}
export interface GetTasksResponse {
  id: string;
  name: string;
  priority: number;
  status: TaskStatus;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;

  createdByMembershipId: string;
  assigneeMembershipId: string;
}
export interface GetProjectsResponse {
  id: string;
  name: string;
  description: string | null;
  status: ProjectStatus;
  visibility: ProjectVisibility;

  startDate: Date | null;
  dueDate: Date | null;
  createdAt: Date;
  updatedAt: Date;

  department: {
    id: string;
    name: string;
  };

  // tasks: ProjectTaskResponse[];
}

export interface ProjectTaskResponse {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: Date | null;
  createdAt: Date;
}