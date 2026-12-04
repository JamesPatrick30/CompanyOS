import { TOKEN_NAMES as TokenNames, JwtPayload } from '@repo/types';
export interface tokenPayload extends JwtPayload {
  sub: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
}

export interface onboardingTokenPayload {
  sub: string;
  sessionId: string;
}
export const TOKEN_NAMES: TokenNames = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
};

