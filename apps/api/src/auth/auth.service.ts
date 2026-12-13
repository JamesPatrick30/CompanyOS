import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { OnboardingTokenPayload, AccessTokenPayload, RefreshTokenPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

import { CacheKeysService} from '../common/keys/cache-keys.service';
import { MembershipsService } from '../memberships/memberships.service';

import { randomUUID } from 'node:crypto';
interface TokensPayload {
    id: string;
    role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD';
    organizationId: string;
    membershipId: string;
    sid: string;
}
@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
        private prisma: PrismaService,
        private redisService: RedisService,
        private cacheKeys: CacheKeysService,
        private membershipService: MembershipsService
    ) {}

    async hashPassword(password: string): Promise<string> {
        return argon2.hash(password);
    }

    async verifyPassword(hash: string, password: string): Promise<boolean> {
        return argon2.verify(hash, password);
    }
    async generateAccessToken(payload: AccessTokenPayload): Promise<string> {
        return this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>(
            'JWT_ACCESS_SECRET',
        ),
            expiresIn: '15m',
            algorithm: 'HS256',
        });
    }

    async generateRefreshToken(payload: RefreshTokenPayload): Promise<string> {
        return this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>(
                'JWT_REFRESH_SECRET',
            ),
            expiresIn: '7d',
            algorithm: 'HS256',
        });
    }

    // if the user has memberships
    async generateChoosingMembershipToken(userId): Promise<string> {

        // Generate a session ID for the onboarding process
        const sessionId = Math.random().toString(36).substring(2, 15);

        await this.redisService.set(this.cacheKeys.onboardTokenKey(sessionId), userId, 24 * 60 * 60); // Store for 24 hours
        const payload: OnboardingTokenPayload = {
            sub: userId,
            sessionId: sessionId,
            purpose: 'CHOOSING_MEMBERSHIP',
        };
        return await this.jwtService.sign(payload, {
            secret: this.configService.getOrThrow<string>(
                'JWT_ONBOARDING_SECRET',
            ),
            expiresIn: '1d',
            algorithm: 'HS256',
        });
    }

    async generateTokens(payload: { id: string; role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD', organizationId: string, membershipId: string, sid: string }): Promise<{ accessToken: string; refreshToken: string }> {
        const accessToken = await this.generateAccessToken({
            sub: payload.id,
            role: payload.role,
            organizationId:payload.organizationId , // You might want to fetch the user's organizationId from the database
            membershipId: payload.membershipId,
            sid: payload.sid,
        });
        const refreshToken = await this.generateRefreshToken({
            sub: payload.id,
            role: payload.role,
            sid: payload.sid,
        });
        return { accessToken, refreshToken };
    }
    // if the user has no memberships
    async generateNoMembershipsToken(userId: string): Promise<string> {
        const sessionId = Math.random().toString(36).substring(2, 15);

        await this.redisService.set(this.cacheKeys.onboardTokenKey(sessionId), userId, 24 * 60 * 60); // Store for 24 hours
        const payload: OnboardingTokenPayload = {
            sub: userId,
            sessionId: sessionId,
            purpose: 'ONBOARDING',
        };
        return await this.jwtService.sign(payload, {
            secret: this.configService.getOrThrow<string>(
                'JWT_ONBOARDING_SECRET',
            ),
            expiresIn: '1d',
            algorithm: 'HS256',
        });
    }


    async signUp(data: { name: string; email: string; password: string }) {
        const existingUser = await this.prisma.user.findUnique({
            where: { email: data.email },
        });
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        const hashedPassword = await this.hashPassword(data.password);

        const user = await this.usersService.createUser({
            name: data.name,
            email: data.email,
            password: hashedPassword,
        });
        return user;
    }

    async validateUser(email: string, password: string): Promise<{ onboardingToken: string, isChoosingMembership: boolean }> {
        const user = await this.usersService.findUserByEmail(email);

        if (!user) {
            throw new ConflictException('User not found');
        }
        if (!await this.verifyPassword(user.passwordHash, password)) {
            throw new ConflictException('Password is incorrect');
        }

        // Find if the user is in the onboarding process
        const membership = await this.prisma.membership.findMany({
            where: {
                userId: user.id,
            },
        });

        let onboardingToken: string;
        if (membership.length === 0) {
            onboardingToken = await this.generateNoMembershipsToken(user.id);
            return { onboardingToken, isChoosingMembership: false };
        }

        onboardingToken = await this.generateChoosingMembershipToken(user.id);

        return { onboardingToken, isChoosingMembership: true  };
    }

    async chooseMembership(userId: string, membershipId: string, cacheTTL: number): Promise<{ accessToken: string, refreshToken: string, slug: string }> {
        // Implement the logic for choosing a membership

        const membership = await this.membershipService.getMembershipByMembershipId(membershipId, userId);

        if (!membership) {
            throw new ConflictException('Membership not found or does not belong to the user');
        }

        if (!membership || membership.status !== 'ACTIVE') {
            throw new ForbiddenException(
                'Membership is unavailable',
            );
        }

        // If the membership is found, proceed with generating tokens
        const sid = randomUUID(); // Generate a unique session ID for this membership selection

        // Store the session ID in Redis with the specified TTL
        const tokensPayload:TokensPayload = {
            id: userId,
            role: membership.role, // You might want to fetch the user's role from the database
            organizationId: membership.organizationId, // You might want to fetch the user's organizationId from the database
            membershipId: membershipId,
            sid: sid,
        }

        await this.redisService.set(this.cacheKeys.sessionKey(sid), JSON.stringify(tokensPayload) , cacheTTL);

        // Generate access and refresh tokens with the session ID
        const { accessToken, refreshToken } = await this.generateTokens(tokensPayload);
        return { accessToken, refreshToken, slug: membership.slug };
    }

    async getSessionPayload(sid: string): Promise<TokensPayload> {
        const sessionData = await this.redisService.get(this.cacheKeys.sessionKey(sid));

        if (!sessionData) {
            throw new ConflictException('Session not found or expired');
        }

        return JSON.parse(sessionData);
    }
}
