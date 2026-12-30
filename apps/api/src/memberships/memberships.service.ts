import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@repo/database';
import {
  MembershipStatus,
  MembershipRole,
  DepartmentRole,
} from '@repo/database';
import { RedisService } from '../redis/redis.service';
import { CacheKeysService } from '../common/keys/cache-keys.service';
import type {
  ChooseMembership,
  MembershipOverviewResponse,
  MembershipsResponse,
  GetMembersResponse
} from '@repo/types';
import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
@Injectable()
export class MembershipsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly cacheKeys: CacheKeysService,
  ) {}

  private readonly CACHE_TTL = 60 * 5;

  async createMembership(
    userId: string,
    organizationId: string,
    role: MembershipRole,
    departmentId: string | null,
    tx: Prisma.TransactionClient,
  ) {
    const membership = await tx.membership.create({
      data: {
        userId,
        organizationId,
        role,
      },
    });

    if (departmentId) {
      const department = await tx.department.findFirst({
        where: {
          id: departmentId,
          organizationId,
        },
      });

      if (!department) {
        throw new NotFoundException(
          'Department not found in this organization',
        );
      }

      const departmentRole =
        role === MembershipRole.ADMIN
          ? DepartmentRole.MANAGER
          : DepartmentRole.MEMBER;

      await tx.departmentMembership.create({
        data: {
          organizationId: organizationId,
          membershipId: membership.id,
          departmentId,
          role: departmentRole,
        },
      });
    }

    return membership;
  }

  async validateMembership(
    userId: string,
    organizationId: string,
  ): Promise<boolean> {
    const cacheKey = this.cacheKeys.validateMembershipKey(
      userId,
      organizationId,
    );

    const cached = await this.redis.get(cacheKey);

    console.log('Cached membership validation result:', cached);
    if (cached !== null) {
      return cached === 'true';
    }

    const membership = await this.prisma.membership.findUnique({
      where: {
        userId_organizationId: {
          userId,
          organizationId,
        },
      },
      select: {
        status: true,
        id: true,
      },
    });

    const isValid = membership?.status === MembershipStatus.ACTIVE;

    await this.redis.set(cacheKey, String(isValid), this.CACHE_TTL);

    return isValid;
  }

  async invalidateMembershipCache(
    userId: string,
    organizationId: string,
  ): Promise<void> {
    const cacheKey = this.cacheKeys.validateMembershipKey(
      userId,
      organizationId,
    );

    await this.redis.del(cacheKey);
  }

  async getMembershipsByUserId(userId: string): Promise<ChooseMembership[]> {
    const cacheKey = this.cacheKeys.membershipsByUserIdKey(userId);

    const cached = await this.redis.get(cacheKey);

    if (cached !== null) {
      return JSON.parse(cached);
    }

    const memberships = await this.prisma.membership.findMany({
      where: { userId },
      select: {
        id: true,
        role: true,
        status: true,
        organization: {
          select: {
            name: true,
          },
        },
        departmentAssignments: {
          select: {
            role: true,
            department: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    const formattedMemberships: ChooseMembership[] = memberships.map(
      (membership) => ({
        membershipId: membership.id,
        role: this.formatRole(
          membership.role,
          membership.departmentAssignments[0]?.role,
        ),
        status: membership.status,
        organizationName: membership.organization.name,
        departmentNames: membership.departmentAssignments.map(
          (assignment) => assignment.department.name,
        ),
      }),
    );

    await this.redis.set(
      cacheKey,
      JSON.stringify(formattedMemberships),
      this.CACHE_TTL,
    );
    return formattedMemberships;
  }

  formatRole(
    role: 'OWNER' | 'ADMIN' | 'MEMBER',
    departmentRole: 'MANAGER' | 'LEAD' | 'MEMBER',
  ): 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD' {
    if (role === 'OWNER') {
      return 'OWNER';
    }

    return departmentRole || 'MEMBER';
  }
  async getMembershipByMembershipId(
    user: AuthSessionPayload | { membership: { id: string }; userId: string },
  ): Promise<MembershipsResponse | null> {
    const cacheKey = this.cacheKeys.membershipByMembershipIdKey(
      user.membership.id,
    );

    const cached = await this.redis.get(cacheKey);

    if (cached !== null) {
      return await JSON.parse(cached);
    }
    const membership = await this.prisma.membership.findUnique({
      where: {
        id: user.membership.id,
        userId: user.userId,
      },
      select: {
        id: true,
        departmentAssignments: {
          select: {
            role: true,
          },
        },
        role: true,
        status: true,
        organizationId: true,
        organization: {
          select: {
            slug: true,
          },
        },
      },
    });

    if (!membership) {
      return null;
    }

    await this.redis.set(
      cacheKey,
      JSON.stringify({
        membershipId: membership.id,
        role: membership.role,
        status: membership.status,
        organizationId: membership.organizationId,
        slug: membership.organization.slug,
      }),
      this.CACHE_TTL,
    );

    return {
      membershipId: membership.id,
      role: membership.role,
      status: membership.status,
      organizationId: membership.organizationId,
      slug: membership.organization.slug,
    };
  }

  calculatePercentage(value: number, total: number): number {
    if (total <= 0) return 0;

    return Number(((value / total) * 100).toFixed(2));
  }

  async getMembershipOverview(
    organizationId: string,
  ): Promise<MembershipOverviewResponse> {
    const now = new Date();

    const cacheKey = this.cacheKeys.membershipOverviewKey(organizationId);
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    const [
      total,
      statusCounts,
      roleCounts,
      invitationCounts,
      expiredInvitations,
      pendingInvitations,
      departmentCount,
      assignedMembers,
      recentMembers,
    ] = await Promise.all([
      // Total memberships
      this.prisma.membership.count({
        where: { organizationId },
      }),

      // Membership status distribution
      this.prisma.membership.groupBy({
        by: ['status'],
        where: { organizationId },
        _count: { _all: true },
      }),

      // Organization role distribution
      this.prisma.membership.groupBy({
        by: ['role'],
        where: { organizationId },
        _count: { _all: true },
      }),

      // Invitation status distribution
      this.prisma.invitation.groupBy({
        by: ['status'],
        where: { organizationId },
        _count: { _all: true },
      }),

      // Expired invitations (still marked PENDING)
      this.prisma.invitation.count({
        where: {
          organizationId,
          status: 'PENDING',
          expiresAt: {
            lte: now,
          },
        },
      }),

      // Valid pending invitations
      this.prisma.invitation.count({
        where: {
          organizationId,
          status: 'PENDING',
          expiresAt: {
            gt: now,
          },
        },
      }),

      // Active departments
      this.prisma.department.count({
        where: {
          organizationId,
          isActive: true,
        },
      }),

      // Distinct active memberships assigned to active departments
      this.prisma.departmentMembership.findMany({
        where: {
          membership: {
            organizationId,
            status: 'ACTIVE',
          },
          department: {
            isActive: true,
          },
        },
        select: {
          membershipId: true,
        },
        distinct: ['membershipId'],
      }),

      // Latest memberships
      this.prisma.membership.findMany({
        where: { organizationId },
        orderBy: {
          createdAt: 'desc',
        },
        take: 5,
        select: {
          id: true,
          role: true,
          status: true,
          createdAt: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Convert grouped results into lookup maps.
    const statuses = Object.fromEntries(
      statusCounts.map(({ status, _count }) => [status, _count._all]),
    );

    const roles = Object.fromEntries(
      roleCounts.map(({ role, _count }) => [role, _count._all]),
    );

    const invitations = Object.fromEntries(
      invitationCounts.map(({ status, _count }) => [status, _count._all]),
    );

    const activeMembers = statuses.ACTIVE ?? 0;

    const assignedMembersCount = assignedMembers.length;

    const unassignedMembers = Math.max(0, activeMembers - assignedMembersCount);

    await this.redis.set(
      cacheKey,
      JSON.stringify({
        summary: {
          total,
          active: statuses.ACTIVE ?? 0,
          inactive: statuses.INACTIVE ?? 0,
          pending: statuses.PENDING ?? 0,
          suspended: statuses.SUSPENDED ?? 0,
          terminated: statuses.TERMINATED ?? 0,
        },

        roles: {
          owner: roles.OWNER ?? 0,
          admin: roles.ADMIN ?? 0,
          member: roles.MEMBER ?? 0,
        },

        invitations: {
          total: Object.values(invitations).reduce(
            (sum, count) => sum + count,
            0,
          ),
          pending: pendingInvitations,
          accepted: invitations.ACCEPTED ?? 0,
          revoked: invitations.REVOKED ?? 0,
          expired: expiredInvitations,
        },

        departments: {
          total: departmentCount,
          assignedMembers: assignedMembersCount,
          unassignedMembers,
        },

        recentMembers: recentMembers.map((membership) => ({
          id: membership.id,
          name: membership.user.name,
          email: membership.user.email,
          role: membership.role,
          status: membership.status,
          joinedAt: membership.createdAt,
        })),

        generatedAt: now,
      }),
    );

    return {
      summary: {
        total,
        active: statuses.ACTIVE ?? 0,
        inactive: statuses.INACTIVE ?? 0,
        pending: statuses.PENDING ?? 0,
        suspended: statuses.SUSPENDED ?? 0,
        terminated: statuses.TERMINATED ?? 0,
      },

      roles: {
        owner: roles.OWNER ?? 0,
        admin: roles.ADMIN ?? 0,
        member: roles.MEMBER ?? 0,
      },

      invitations: {
        total: Object.values(invitations).reduce(
          (sum, count) => sum + count,
          0,
        ),
        pending: pendingInvitations,
        accepted: invitations.ACCEPTED ?? 0,
        revoked: invitations.REVOKED ?? 0,
        expired: expiredInvitations,
      },

      departments: {
        total: departmentCount,
        assignedMembers: assignedMembersCount,
        unassignedMembers,
      },

      recentMembers: recentMembers.map((membership) => ({
        id: membership.id,
        name: membership.user.name,
        email: membership.user.email,
        role: membership.role,
        status: membership.status,
        joinedAt: membership.createdAt,
      })),

      generatedAt: now,
    };
  }

  async getMemberships(user: AuthSessionPayload): Promise<GetMembersResponse[]> {

    const membershipRole = user.membership.role;
    const departmentRole = user.department?.role;

    if (!membershipRole) {
      throw new ForbiddenException(
        'Membership role not found for the user',
      );
    }

    if (membershipRole === MembershipRole.OWNER) {
      const memberships = await this.prisma.membership.findMany({
        where: { organizationId: user.membership.organizationId },
        select: {
          id: true,
          role: true,
          status: true,
          user: {
            select: {
              name: true,
              email: true,
            },
          },
          departmentAssignments: {
            select: {
              role: true,
              department: {
                select: {
                  name: true,
                },
              },
            },
          },
        },
      });

      return memberships.map((membership) => ({
        ...membership,
        user: [membership.user] as [typeof membership.user],
      }));
    }

    if (!user.department?.id) {
      throw new ForbiddenException(
        'Department ID not found for the user',
      );
    }
    if (!departmentRole) {
      throw new ForbiddenException(
        'Department role not found for the user',
      );
    }

    const memberships = await this.prisma.membership.findMany({
      where: {
        organizationId: user.membership.organizationId,
        departmentAssignments: {
          some: {
            departmentId: user.department.id,
          },
        },
      },
      select: {
        id: true,
        role: true,
        status: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        departmentAssignments: {
          select: {
            role: true,
            department: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    return memberships.map((membership) => ({
      ...membership,
      user: [membership.user] as [typeof membership.user],
    }));
  }
  async updateMembershipStatus(
    user: AuthSessionPayload,
    membershipId: string,
    status: MembershipStatus,
  ): Promise<{ mesage: string }> {
    const isValidMembership = await this.getMembershipByMembershipId(user);

    if (!isValidMembership) {
      throw new ForbiddenException(
        'Membership not found or does not belong to the user',
      );
    }

    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
      select: { status: true },
    });

    if (!membership) {
      throw new NotFoundException('Membership not found');
    }

    if (membership.status === status) {
      throw new BadRequestException(
        'Membership status is already set to the requested value',
      );
    }

    // Update the membership status
    await this.prisma.membership.update({
      where: { id: membershipId },
      data: { status: status },
    });

    // Invalidate the cache for memberships by user ID
    const cacheKey = this.cacheKeys.membershipsByUserIdKey(user.userId);
    await this.redis.del(cacheKey);

    return { mesage: 'Membership status updated successfully' };
  }

  async updateMembershipRole(
    user: AuthSessionPayload,
    membershipId: string,
    role: MembershipRole,
  ): Promise<{ mesage: string }> {
    const isValidMembership = await this.getMembershipByMembershipId(user);

    if (!isValidMembership) {
      throw new ForbiddenException(
        'Membership not found or does not belong to the user',
      );
    }

    // Update the membership role
    await this.prisma.membership.update({
      where: { id: membershipId },
      data: { role: role },
    });

    // Invalidate the cache for memberships by user ID
    const cacheKey = this.cacheKeys.membershipsByUserIdKey(membershipId);
    await this.redis.del(cacheKey);

    return { mesage: 'Membership role updated successfully' };
  }
}
