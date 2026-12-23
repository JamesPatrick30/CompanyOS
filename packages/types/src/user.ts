import { DepartmentRole, MembershipRole } from "@repo/database";

export interface User {
    id: string;
    email: string;
    name: string;
}

export interface changePasswordDto {
    currentPassword: string;
    newPassword: string;
}

export interface changeNameDto {
    newName: string;
}

export interface GetUserInfo{
    userId: string;
    name: string;
    email: string;
    department: {
        id: string;
        role: DepartmentRole;
    } | null;

    membership: {
        id: string;
        role: MembershipRole;
        status: string;
    };

    organization: {
        id: string;
        name: string;
        slug: string;
    };
}