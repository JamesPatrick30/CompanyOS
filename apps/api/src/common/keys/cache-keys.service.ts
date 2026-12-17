import { Injectable } from '@nestjs/common';

@Injectable()
export class CacheKeysService {
  static readonly ONBOARD_SESSION = 'onboard-session';

  sessionKey(sessionId: string): string {
    return `session:${sessionId}`;
  }

  onboardTokenKey(sessionId: string): string {
    return `onboard-session:${sessionId}`;
  }

  validateMembershipKey(userId: string, orgId: string): string {
    return `membership:${userId}:${orgId}`;
  }

  membershipsByUserIdKey(userId: string): string {
    return `memberships:${userId}`;
  }

  membershipOverviewKey(organizationId: string): string {
    return `membership-overview:${organizationId}`;
  }

  invitationsByOrganizationIdKey(organizationId: string): string {
    return `invitations:${organizationId}`;
  }

  invitationByTokenKey(token: string): string {
    return `invitation:${token}`;
  }

  deparmentStatusKey(departmentId: string): string {
    return `department-status:${departmentId}`;
  }

  departmentRoleKey(membershipId: string, departmentId: string): string {
    return `department-role:${membershipId}:${departmentId}`;
  }

  membershipByMembershipIdKey(membershipId: string): string {
    return `membership:${membershipId}`;
  }
}
