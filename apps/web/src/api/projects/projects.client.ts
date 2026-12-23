import { apiFetch } from "@/api/fetcher";
import { CreateProjectRequest, GetProjectsResponse } from "@repo/types";
export async function createProject(data: CreateProjectRequest) {
  return apiFetch("/projects", {
    method: "POST",
    body: data,
  });
}

export async function getProjects(): Promise<GetProjectsResponse[]> {
  return apiFetch("/projects", {
    method: "GET",
  });
}

export async function getProjectsByDepartment(
  departmentId: string
): Promise<GetProjectsResponse[]> {
  return apiFetch(`/projects/${departmentId}`, {
    method: "GET",
  });
}