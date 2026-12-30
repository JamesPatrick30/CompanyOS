// api/tasks/task.client.ts
import { apiFetch } from '../fetcher';
import {
  Task,
  TaskListItem,
  CreateTaskInput,
  UpdateTaskInput,
  UpdateStatusDto,
} from "@repo/types";

export async function getMyTasks(): Promise<TaskListItem[]> {
  return apiFetch("/tasks");
}

export async function getOrganizationTasks(): Promise<TaskListItem[]> {
  return apiFetch("/tasks/organization-tasks");
}

export async function getProjectTasks(
  projectId: string
): Promise<TaskListItem[]> {
  return apiFetch(`/tasks/project?projectId=${projectId}`);
}

export async function updateTaskStatus(taskId: string, status: UpdateStatusDto): Promise<Task> {
  return apiFetch(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    body:  status ,
  });
}

export async function createTask(task:CreateTaskInput): Promise<Task> {
  return apiFetch('/tasks', {
    method: 'POST',
    body: task,
  });
}

export async function updateTask(taskId: string, task: Partial<UpdateTaskInput>): Promise<Task> {
  return apiFetch(`/tasks/${taskId}`, {
    method: 'PATCH',
    body: task,
  });
}

export async function deleteTask(taskId: string): Promise<void> {
  return apiFetch(`/tasks/${taskId}`, {
    method: 'DELETE',
  });
}