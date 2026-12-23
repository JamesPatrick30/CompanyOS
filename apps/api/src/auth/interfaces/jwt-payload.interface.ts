import type { DepartmentRole, MembershipRole } from '@repo/database';
import type { AuthSessionPayloadType } from '@repo/types';
// Normal authentication
export interface AccessTokenPayload {
  sub: string;
  sid: string;
}

export interface RefreshTokenPayload {
  sub: string;
  sid: string;
}

export interface AuthSessionPayload extends AuthSessionPayloadType {
  userId: string;
  department: {
    id: string;
    role: DepartmentRole;
  } | null;

  membership: {
    id: string;
    organizationId: string;
    role: MembershipRole;
  };
}
// Onboarding-only authentication
export interface OnboardingTokenPayload {
  sub: string;
  sessionId: string;

  // Either creating a new organization or Choosing membership
  purpose: 'ONBOARDING' | 'CHOOSING_MEMBERSHIP';
}

export const TOKEN_NAMES = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
  ONBOARDING_TOKEN: 'onboardingToken',
} as const;
