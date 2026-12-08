import { apiFetch } from './fetcher';
import type { ChooseMembership, ChooseMembershipResponse } from '@repo/types';

export function getMemberships() {
    try{ 
        return apiFetch<ChooseMembership[]>('/memberships', {
            method: 'GET',
        });
    }catch (error) {
        console.error('Error fetching memberships:', error);
        throw error;
    }
}

export function chooseMembership(membershipId: string): Promise<ChooseMembershipResponse> {
    try {
        const response = apiFetch<ChooseMembershipResponse>(`/auth/${membershipId}/choose`, {
            method: 'POST',
        });
        return response;
    }catch (error) {
        console.error('Error choosing membership:', error);
        throw error;
    }
}