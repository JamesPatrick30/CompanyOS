import { ConflictException, Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { onboardingTokenPayload, tokenPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

import CacheKeys from '../common/keys/cacheKeys';
@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
        private prisma: PrismaService,
        private redisService: RedisService,
    ) {}

    async hashPassword(password: string): Promise<string> {
        return argon2.hash(password);
    }

    async verifyPassword(hash: string, password: string): Promise<boolean> {
        return argon2.verify(hash, password);
    }
    async generateAccessToken(payload: tokenPayload): Promise<string> {
        return this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>(
            'JWT_ACCESS_SECRET',
        ),
            expiresIn: '15m',
            algorithm: 'HS256',
        });
    }

    async generateRefreshToken(payload: tokenPayload): Promise<string> {
        return this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>(
                'JWT_REFRESH_SECRET',
            ),
            expiresIn: '7d',
            algorithm: 'HS256',
        });
    }

    async generateTokens(user: {
        id: string;
        email: string;
        role: 'OWNER' | 'ADMIN' | 'MEMBER';
    }) {
        const payload: tokenPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.generateAccessToken(payload),
            this.generateRefreshToken(payload),
        ]);

        return {
            accessToken,
            refreshToken,
        };
    }

    async generateOnboardingToken(userId): Promise<string> {

        // Generate a session ID for the onboarding process
        const sessionId = Math.random().toString(36).substring(2, 15);

        await this.redisService.set(CacheKeys.onboardTokenKey(sessionId), userId, 24 * 60 * 60); // Store for 24 hours
        const payload: onboardingTokenPayload = {
            sub: userId,
            sessionId: sessionId,
        };
        console.log('Onboarding token payload:', payload);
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

    async validateUser(email: string, password: string): Promise<{ accessToken: string; refreshToken?: string }> {
        const user = await this.usersService.findUserByEmail(email);

        if (!await this.verifyPassword(user.passwordHash, password)) {
            throw new ConflictException('Invalid credentials');
        }

        // Find if the user is in the onboarding process
        const membership = await this.prisma.membership.findMany({
            where: {
                userId: user.id,
            },
        });

        console.log('Memberships found for user:', membership);
        if (membership.length === 0) {
            const accessToken = await this.generateOnboardingToken(user.id);
            return { accessToken };
        }
        return await this.generateTokens({ id: user.id, email: user.email, role: user.role });
    }
}
