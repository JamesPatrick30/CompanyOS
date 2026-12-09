// src/api/membership/membership.server.ts
import 'server-only';
import { serverFetch } from '../server-fetch';
import type { Membership } from '@repo/types';

export function getMyMembership() {
  return serverFetch<Membership>('/memberships/me'); // use your real route
}