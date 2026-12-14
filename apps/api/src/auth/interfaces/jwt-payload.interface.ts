import type { JwtPayload } from '@repo/types';

// Normal authentication
export interface AccessTokenPayload extends JwtPayload {
  sub: string;
  organizationId: string;
  membershipId: string;
  sid: string;
}

export interface RefreshTokenPayload extends JwtPayload {
  sub: string;
  sid: string;
  role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD';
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
