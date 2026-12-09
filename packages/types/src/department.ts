export interface CreateDepartmentDto {
    name: string;
}

export interface ChangeDepartmentNameDto {
    departmentId: string;
    newName: string;
}

export interface DeactivateDepartmentDto {
    organizationId: string;
    departmentId: string;
}

export interface GetDepartmentResponse {
    id: string;
    name: string;
    assignments:{
        membershipId: string;
        role: string;
    }[],
    createdAt: string;
    isActive: boolean;
}