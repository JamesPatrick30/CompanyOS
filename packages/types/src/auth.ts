export interface LoginRequest{
    email: string;
    password: string;
}

export interface SignUpRequest{
    name: string;
    email: string;
    password: string;
}

// tokens names
export interface TOKEN_NAMES {
    ACCESS_TOKEN: 'accessToken';
    REFRESH_TOKEN: 'refreshToken';
};

export interface JwtPayload {
  sub: string;
  email: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER';
}

export interface LoginResponse {
    success: boolean;
    redirectTo: '/onboard' | '/dashboard';
    requiresOnboarding: boolean;
}