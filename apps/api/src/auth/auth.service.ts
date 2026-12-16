import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import type{
  OnboardingTokenPayload,
  AccessTokenPayload,
  RefreshTokenPayload,
  AuthSessionPayload
} from './interfaces/jwt-payload.interface';

import { DepartmentService } from '../department/department.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as argon2 from 'argon2';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

import { CacheKeysService } from '../common/keys/cache-keys.service';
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
    private membershipService: MembershipsService,
    private departmentService: DepartmentService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password);
  }

  async verifyPassword(hash: string, password: string): Promise<boolean> {
    return argon2.verify(hash, password);
  }
  async generateAccessToken(payload: AccessTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: '15m',
      algorithm: 'HS256',
    });
  }

  async generateRefreshToken(payload: RefreshTokenPayload): Promise<string> {
    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: '7d',
      algorithm: 'HS256',
    });
  }

  // if the user has memberships
  async generateChoosingMembershipToken(userId): Promise<string> {
    // Generate a session ID for the onboarding process
    const sessionId = Math.random().toString(36).substring(2, 15);

    await this.redisService.set(
      this.cacheKeys.onboardTokenKey(sessionId),
      userId,
      24 * 60 * 60,
    ); // Store for 24 hours
    const payload: OnboardingTokenPayload = {
      sub: userId,
      sessionId: sessionId,
      purpose: 'CHOOSING_MEMBERSHIP',
    };
    return await this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ONBOARDING_SECRET'),
      expiresIn: '1d',
      algorithm: 'HS256',
    });
  }

  async generateTokens(payload: {
    sid: string;
    sub: string;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = await this.generateAccessToken({
      sub: payload.sub,
      sid: payload.sid,
    });
    const refreshToken = await this.generateRefreshToken({
      sub: payload.sub,
      sid: payload.sid,
    });
    return { accessToken, refreshToken };
  }
  // if the user has no memberships
  async generateNoMembershipsToken(userId: string): Promise<string> {
    const sessionId = Math.random().toString(36).substring(2, 15);

    await this.redisService.set(
      this.cacheKeys.onboardTokenKey(sessionId),
      userId,
      24 * 60 * 60,
    ); // Store for 24 hours
    const payload: OnboardingTokenPayload = {
      sub: userId,
      sessionId: sessionId,
      purpose: 'ONBOARDING',
    };
    return await this.jwtService.sign(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ONBOARDING_SECRET'),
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

  async validateUser(
    email: string,
    password: string,
  ): Promise<{ onboardingToken: string; isChoosingMembership: boolean }> {
    const user = await this.usersService.findUserByEmail(email);

    if (!user) {
      throw new ConflictException('User not found');
    }
    if (!(await this.verifyPassword(user.passwordHash, password))) {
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

    return { onboardingToken, isChoosingMembership: true };
  }

  
  async chooseMembership(
    userId: string,
    membershipId: string,
    cacheTTL: number,
  ): Promise<{
    accessToken: string;
    refreshToken: string;
    slug: string;
  }> {
    // 1. Validate membership ownership and existence.
    const membership =
      await this.membershipService.getMembershipByMembershipId(
        {membership: {id: membershipId}, userId,}
      );

    if (!membership) {
      throw new NotFoundException(
        'Membership not found.',
      );
    }

    // 2. Validate membership status.
    if (membership.status !== 'ACTIVE') {
      throw new ForbiddenException(
        'Membership is inactive.',
      );
    }

    // 3. Retrieve department membership.
    const departmentMembership =
      await this.departmentService.getDepartmentByMembershipId(
        membershipId,
      );

    // 4. Validate department requirements.
    if (!departmentMembership && membership.role !== 'OWNER') {
      throw new ForbiddenException(
        'You must belong to an active department.',
      );
    }

    if (
      departmentMembership &&
      !departmentMembership.isActive &&
      membership.role !== 'OWNER'
    ) {
      throw new ForbiddenException(
        'Your department is inactive.',
      );
    }

    // 5. Generate a unique session ID.
    const sid = randomUUID();

    // 6. Build access token payload.
    const tokenPayload: AccessTokenPayload = {
      sub: membershipId,
      sid,
    };

    // 7. Build department session payload.
    const departmentPayload:
      AuthSessionPayload['department'] =
        departmentMembership
          ? {
              id: departmentMembership.id,
              role: departmentMembership.role,
            }
          : null;

    // 8. Build session payload.
    const sessionPayload: AuthSessionPayload = {
      userId: userId,
      department: departmentPayload,
      membership: {
        id: membership.membershipId,
        organizationId: membership.organizationId,
        role: membership.role,
      },
    };

    // 9. Generate tokens.
    const { accessToken, refreshToken } =
      await this.generateTokens(tokenPayload);

    // 10. Persist session in Redis.
    await this.redisService.set(
      this.cacheKeys.sessionKey(sid),
      JSON.stringify(sessionPayload),
      cacheTTL,
    );

    return {
      accessToken,
      refreshToken,
      slug: membership.slug,
    };
  }


  async getSessionPayload(sid: string): Promise<AuthSessionPayload> {
    const sessionData = await this.redisService.get(
      this.cacheKeys.sessionKey(sid),
    );

    if (!sessionData) {
      throw new ConflictException('Session not found or expired');
    }

    return JSON.parse(sessionData);
  }
}
