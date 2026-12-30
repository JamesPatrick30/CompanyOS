
import { TaskStatus, TaskPriority } from "@repo/database";

// Status update
export interface UpdateStatusDto {
  status: TaskStatus;
}

// Basic task entity
export interface Task {
  id: string;
  organizationId: string;
  projectId: string | null;

  title: string;
  description: string | null;

  status: TaskStatus;
  priority: TaskPriority;

  createdByMembershipId: string;
  assigneeMembershipId: string | null;

  dueDate: string | null;
  completedAt: string | null;

  createdAt: string;
  updatedAt: string;
}

// Task representation for frontend lists
export interface TaskListItem {
  id: string;
  title: string;
  description: string | null;

  status: TaskStatus;
  priority: TaskPriority;

  project: {
    id: string;
    name: string;
  } | null;

  assignee: {
    membershipId: string;
    name: string;
  } | null;

  createdBy: {
    membershipId: string;
    name: string;
  };

  dueDate: string | null;
  completedAt: string | null;

  createdAt: string;
  updatedAt: string;
}

// Create task
export interface CreateTaskInput {
  title: string;
  description?: string | null;
  assigneeMembershipId?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  projectId?: string | null;
}

// Update task
export interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  assigneeMembershipId?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  projectId?: string | null;
}


export enum TaskStatusType {
  CANCELLED = "CANCELLED",
  DONE = "DONE",
  IN_PROGRESS = "IN_PROGRESS",
  IN_REVIEW = "IN_REVIEW",
  TODO = "TODO",
}
export enum TaskPriorityType {
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  URGENT = "URGENT",
}