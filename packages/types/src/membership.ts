import { DepartmentRole, MembershipRole, MembershipStatus } from "@repo/database";

export interface ChooseMembership {
  role: "OWNER" | "MANAGER" | "MEMBER" | "LEAD";
  organizationName: string;
  membershipId: string;
  departmentNames: string[];
  status: "ACTIVE" | "INACTIVE" | "PENDING" | "SUSPENDED" | "TERMINATED";
}

export interface ChooseMembershipResponse {
  success: boolean;
  redirectTo: string;
}

export interface UpdateMembershipStatus {
  status: MembershipStatus;
}

export interface MembershipRoleEnum {
  role: MembershipRole;
}
export interface UpdateMembershipRole {
  role: MembershipRole;
}

export interface MembershipsResponse {
  membershipId: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  status: MembershipStatus;
  organizationId: string;
  slug: string;
}
export interface MembershipOverviewResponse {
  summary: {
    total: number;
    active: number;
    inactive: number;
    pending: number;
    suspended: number;
    terminated: number;
  };

  roles: {
    owner: number;
    admin: number;
    member: number;
  };

  invitations: {
    total: number;
    pending: number;
    accepted: number;
    revoked: number;
    expired: number;
  };

  departments: {
    total: number;
    assignedMembers: number;
    unassignedMembers: number;
  };

  recentMembers: {
    id: string;
    name: string;
    email: string;
    role: MembershipRole;
    status: MembershipStatus;
    joinedAt: Date;
  }[];

  generatedAt: Date;
}
export interface GetMembersResponse {
  id: string;
  role: MembershipRole;
  status: MembershipStatus;
  user: [{
    name: string;
    email: string;
  }]
  departmentAssignments: {
    role: DepartmentRole;
    department: {
      name: string;
    };
  }[];
}