import { Injectable } from '@nestjs/common';


@Injectable()
export class CacheKeysService {
    static readonly ONBOARD_SESSION = 'onboard-session';


    sessionKey(sessionId: string): string {
        return `session:${sessionId}`;
    }

    onboardTokenKey(sessionId: string): string {
        return `onboard-session:${sessionId}`;
    }

    validateMembershipKey(userId: string, orgId: string): string {
        return `membership:${userId}:${orgId}`;
    }

    membershipsByUserIdKey(userId: string): string {
        return `memberships:${userId}`;
    }
}