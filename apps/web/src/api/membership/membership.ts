import { apiFetch } from "../fetcher";
import type {
  ChooseMembership,
  ChooseMembershipResponse,
  MembershipsResponse,
  MembershipOverviewResponse,
} from "@repo/types";

export const getMemberships = (): Promise<ChooseMembership[]> =>
  apiFetch("/memberships");

export const chooseMembership = (
  membershipId: string,
): Promise<ChooseMembershipResponse> =>
  apiFetch(`/auth/${membershipId}/choose`, {
    method: "POST",
  });
export const getMyMembership = (): Promise<MembershipsResponse> =>
  apiFetch("/memberships/me");

export const getMembershipOverview = (): Promise<MembershipOverviewResponse> =>
  apiFetch("/memberships/overview");
