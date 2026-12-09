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

export interface Membership { 
    membershipId: string; 
    role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD'; 
    status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED' | 'TERMINATED'; 
    organizationId: string, 
    slug: string 
}