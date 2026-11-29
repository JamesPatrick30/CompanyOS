import { TOKEN_NAMES as TokenNames, JwtPayload } from '@repo/types';
export interface tokenPayload extends JwtPayload {
  sub: string;
  email: string;
  role: 'user' | 'admin';
}

export const TOKEN_NAMES: TokenNames = {
  ACCESS_TOKEN: 'accessToken',
  REFRESH_TOKEN: 'refreshToken',
};

