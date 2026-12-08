export interface ChooseMembership{
    role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD';
    organizationName: string;
    membershipId: string;
    departmentNames: string[];
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED' | 'TERMINATED';
}

export interface ChooseMembershipResponse {
    success: boolean;
    redirectTo: string 
}