import type { MembershipOverviewResponse } from "@repo/types";

export type MembershipSummary = NonNullable<
  MembershipOverviewResponse["summary"]
>;
export type MembershipRoles = NonNullable<MembershipOverviewResponse["roles"]>;
export type MembershipDepartments = NonNullable<
  MembershipOverviewResponse["departments"]
>;
export type MembershipInvitationSummary = NonNullable<
  MembershipOverviewResponse["invitations"]
>;
export type RecentMember = NonNullable<
  MembershipOverviewResponse["recentMembers"]
>[number];
