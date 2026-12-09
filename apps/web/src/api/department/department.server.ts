// src/api/membership/membership.server.ts
import 'server-only';
import { serverFetch } from '../server-fetch';
import type { Membership } from '@repo/types';



export function getMyDepartment() {
  return serverFetch<Membership>('/department/owner'); // use your real route
}