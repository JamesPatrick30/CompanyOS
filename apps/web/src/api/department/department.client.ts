
import { apiFetch } from '../fetcher';
import type {
  CreateDepartmentDto,
  ChangeDepartmentNameDto,
  GetDepartmentResponse
} from '@repo/types';

export function createDepartment(data: CreateDepartmentDto) {
  return apiFetch('/department/create', {
    method: 'POST',
    body: data,
  });
}

export function getDepartment(): Promise<GetDepartmentResponse[]> {
  return apiFetch('/department/owner', {
    method: 'GET',
  });
}

export function renameDepartment({ departmentId, newName }: ChangeDepartmentNameDto) {
  return apiFetch(`/department/change-name`,
    {
        method: 'PATCH',
        body: {
            departmentId,
            newName
        }
    }
  );
}