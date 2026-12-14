import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EmailQueueService } from './queue/email/email-queue.service';
import { EmailJobData, Invitation } from '@repo/types';
import { PrismaService } from '../prisma/prisma.service';
import { MembershipsService } from '../memberships/memberships.service';
import { InvitationStatus, MembershipRole } from '@repo/database';
import { UsersService } from '../users/users.service';
import { OrganizationService } from '../organization/organization.service';
import { randomBytes } from 'crypto';

import { ConfigService } from '@nestjs/config';
import { CacheKeysService } from '../common/keys/cache-keys.service';
import { RedisService } from '../redis/redis.service';

import type { InvitationEmailData, InvitationResponse } from '@repo/types';
import { OnboardingTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { createHash } from 'node:crypto';
// interface InvitationEmailCacheData {
//   nameOfInvitedUser: string;
//   email: string;
//   organizationName: string;
//   invitedBy: string;
//   role: MembershipRole;
//   invitationUrl: string;
//   expiresAt: Date;
// }

@Injectable()
export class InvitationService {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly membershipsService: MembershipsService,
    private readonly emailQueueService: EmailQueueService,
    private readonly cacheKeys: CacheKeysService,
    private readonly redis: RedisService,
    private readonly organizationService: OrganizationService,
    private readonly prisma: PrismaService, // Assuming you have a PrismaService for database operations
  ) {}

  private hashInvitationToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
  async addInvitationToCache(cacheKey: string, invitation: Invitation) {
    console.log(
      'Adding invitation to cache:',
      invitation,
      'with cacheKey:',
      cacheKey,
    );
    await this.redis.lpush(cacheKey, JSON.stringify(invitation), 3600); // Cache for 1 hour
  }

  async getInvitationsByOrganizationId(
    organizationId: string,
  ): Promise<Invitation[]> {
    console.log('Fetching invitations for organizationId:', organizationId);
    const cacheKey =
      this.cacheKeys.invitationsByOrganizationIdKey(organizationId);
    const cachedInvitations = await this.redis.lrange(cacheKey);

    if (cachedInvitations.length > 0) {
      return cachedInvitations.map((invitation) => JSON.parse(invitation));
    }

    const invitations = await this.prisma.invitation.findMany({
      where: { organizationId },
      select: {
        id: true,
        email: true,
        role: true,
        departmentId: true,
        invitedByUserId: true,
        organizationId: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        expiresAt: true,
      },
    });

    console.log('Fetched invitations from database:', invitations);
    // Cache the invitations for 1 hour
    invitations.forEach(async (invitation) => {
      await this.addInvitationToCache(cacheKey, invitation);
    });

    return invitations;
  }

  async createInvitation(
    email: string,
    organizationId: string,
    invitedBy: string,
    role: MembershipRole,
    departmentId: string,
    nameOfInvitedUser: string,
  ) {
    // Implementation for creating an invitation

    const isValid = await this.membershipsService.validateMembership(
      invitedBy,
      organizationId,
    );
    if (!isValid) {
      throw new Error('Invalid invitation');
    }

    const invitedByUser = await this.usersService.findUserById(invitedBy);

    if (!invitedByUser) {
      throw new NotFoundException('Inviting user not found');
    }

    const organization =
      await this.organizationService.getOrganizationById(organizationId);

    if (!organization) {
      throw new NotFoundException('Organization not found');
    }

    // Generate a unique token for the invitation
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashInvitationToken(rawToken);

    const invitationData = await this.prisma.invitation.create({
      data: {
        tokenHash: tokenHash, // Replace with actual token hashing logic
        email,
        organizationId,
        invitedByUserId: invitedBy,
        role,
        departmentId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Expires in 7 days
      },
    });

    const url = new URL(
      `${this.configService.get<string>('CLIENT_URL')}/invite?token=${rawToken}`,
    );
    await this.sendInvitation(
      invitationData.email,
      organization.name,
      invitedByUser.name,
      role,
      url.toString(),
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      nameOfInvitedUser,
    );

    const cacheKey =
      this.cacheKeys.invitationsByOrganizationIdKey(organizationId);
    await this.addInvitationToCache(cacheKey, {
      id: invitationData.id,
      email: invitationData.email,
      role: invitationData.role,
      status: invitationData.status,
      expiresAt: invitationData.expiresAt,
    });
    return invitationData;
  }

  async sendInvitation(
    to: string,
    organizationName: string,
    invitedByName: string,
    role: MembershipRole,
    invitationUrl: string,
    expiresAt: Date,
    nameOfInvitedUser: string,
  ) {
    const emailData: InvitationEmailData = {
      nameOfInvitedUser: nameOfInvitedUser,
      organizationName: organizationName,
      invitedBy: invitedByName,
      role: role,
      expiresAt: expiresAt,
      invitationUrl: invitationUrl,
      EmailData: {
        to: to,
        subject: `You're invited to join ${organizationName} on CompanyOS`,
      },
    };

    await this.emailQueueService.sendEmailInvitation(emailData);

    return {
      message: `Invitation job created with ${to}`,
    };
  }

  async getInvitationByToken(
    token: string,
  ): Promise<InvitationResponse | null> {
    const cacheKey = this.cacheKeys.invitationByTokenKey(token);
    const cachedInvitation = await this.redis.get(cacheKey);

    if (cachedInvitation) {
      return JSON.parse(cachedInvitation);
    }

    const tokenHash = this.hashInvitationToken(token);
    const invitation = await this.prisma.invitation.findUnique({
      where: { tokenHash: tokenHash },
      select: {
        organization: {
          select: {
            name: true,
          },
        },
        expiresAt: true,
        email: true,
        role: true,
        invitedByUserId: true,
        status: true,
      },
    });

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    if (invitation.expiresAt < new Date()) {
      throw new ConflictException('Invitation has expired');
    }

    if (invitation.status === 'ACCEPTED') {
      throw new ConflictException('Invitation has already been accepted');
    }

    await this.redis.set(cacheKey, JSON.stringify(invitation), 3600); // Cache for 1 hour

    return invitation;
  }

  async acceptInvitation(token: string, user: OnboardingTokenPayload) {
    const tokenHash = this.hashInvitationToken(token);

    return this.prisma.$transaction(async (tx) => {
      const currentUser = await tx.user.findUnique({
        where: { id: user.sub },
      });

      if (!currentUser) {
        throw new NotFoundException('User not found');
      }

      // Soon, we might want to check if the user's email is verified before allowing them to accept an invitation. This is commented out for now, but can be enabled in the future.
      // if (!currentUser.emailVerified) {
      //   throw new ForbiddenException('Please verify your email first');
      // }

      const invitation = await tx.invitation.findUnique({
        where: { tokenHash },
      });

      if (!invitation) {
        throw new NotFoundException('Invitation not found');
      }

      if (invitation.status === InvitationStatus.ACCEPTED) {
        throw new ConflictException('Invitation has already been accepted');
      }

      if (invitation.status !== InvitationStatus.PENDING) {
        throw new ConflictException('Invitation is no longer valid');
      }

      const now = new Date();

      if (invitation.expiresAt <= now) {
        throw new ConflictException('Invitation has expired');
      }

      if (
        invitation.email.trim().toLowerCase() !==
        currentUser.email.trim().toLowerCase()
      ) {
        throw new ForbiddenException(
          'This invitation is not for the current user',
        );
      }

      const claimed = await tx.invitation.updateMany({
        where: {
          id: invitation.id,
          status: InvitationStatus.PENDING,
          expiresAt: { gt: now },
        },
        data: {
          status: InvitationStatus.ACCEPTED,
          acceptedAt: now,
        },
      });

      if (claimed.count !== 1) {
        throw new ConflictException('Invitation is no longer available');
      }

      const membership = await this.membershipsService.createMembership(
        user.sub,
        invitation.organizationId,
        invitation.role,
        invitation.departmentId,
        tx,
      );

      await tx.invitation.update({
        where: { id: invitation.id },
        data: { membershipId: membership.id },
      });

      return {
        message: 'Invitation accepted successfully',
        membership,
      };
    });
  }
}
