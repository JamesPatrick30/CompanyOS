
import { apiFetch } from '../fetcher';
import type {
  ChooseMembership,
  ChooseMembershipResponse,
  Membership,
} from '@repo/types';

export const getMemberships = (): Promise<ChooseMembership[]> =>
  apiFetch('/memberships');

export const chooseMembership = (
  membershipId: string,
): Promise<ChooseMembershipResponse> =>
  apiFetch(`/auth/${membershipId}/choose`, {
    method: 'POST',
  });
export const getMyMembership = (): Promise<Membership> =>
  apiFetch('/memberships/me');

