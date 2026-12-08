export interface CreateInvitationDto {
    email: string;
    role: 'ADMIN'| 'MEMBER';
    organizationId: string;
    departmentId: string;
}

export interface CreateInvitationServiceDto {
    email: string;
    invitedByUserId: string;
    organizationId: string;
    role: string;
    departmentId?: string;
}