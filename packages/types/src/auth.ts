import { DepartmentRole, MembershipRole } from "@repo/database";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignUpRequest {
  name: string;
  email: string;
  password: string;
}

// tokens names
export interface TOKEN_NAMES {
  ACCESS_TOKEN: "accessToken";
  REFRESH_TOKEN: "refreshToken";
}

export interface LoginResponse {
  success: boolean;
  redirectTo: "/onboard" | "/dashboard";
  requiresOnboarding: boolean;
}

export interface AuthSessionPayloadType{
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
