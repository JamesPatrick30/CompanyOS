import { CreateOrgDto } from '@repo/types';
import { apiFetch } from './fetcher';

export async function createOrganization(data: CreateOrgDto) {
  const response = await apiFetch('/organization', {
    method: 'POST',
    body: { ...data },
  });
  return response;
}

export async function createOnboardingOrganization(data: CreateOrgDto) {
  const response = await apiFetch('/organization/onboard/create', {
    method: 'POST',
    body: { ...data },
  });
  return response;
}