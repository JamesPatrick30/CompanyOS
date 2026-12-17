import { ProjectVisibility } from '@repo/database';
export interface CreateProjectRequest {
  name: string;
  description?: string;
  departmentId: string;
  startDate?: string;
  dueDate?: string;
  visibility: ProjectVisibility;
}