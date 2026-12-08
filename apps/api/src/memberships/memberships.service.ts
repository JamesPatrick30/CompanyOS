import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MembershipStatus, type MembershipRole, type DepartmentRole } from '@repo/database';
import { RedisService } from '../redis/redis.service';
import { CacheKeysService } from '../common/keys/cache-keys.service';
import type { ChooseMembership } from '@repo/types';
@Injectable()
export class MembershipsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly cacheKeys: CacheKeysService
  ) {}

  private readonly CACHE_TTL = 60 * 5;

  async createMembership(userId: string, organizationId: string, role: MembershipRole) {
    return this.prisma.membership.create({
      data: {
        userId,
        organizationId,
        role,
      },
    });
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
            },
        });

        const isValid = membership?.status === MembershipStatus.ACTIVE;

        await this.redis.set(
            cacheKey,
            String(isValid),
            this.CACHE_TTL,
        );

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
      console.log('Returning memberships from cache for userId:', JSON.parse(cached));
      return JSON.parse(cached);
    }
  
    const memberships = await this.prisma.membership.findMany({
      where: { userId },
      select: {
        id: true,
        role: true,
        status: true,
        organization:{
          select: {
            name: true,
          }
        },
        departmentAssignments:{
          select: {
            role: true,
            department: {
              select: {
                name: true,
              }
            }
          }
        }
      }
    });

    const formattedMemberships: ChooseMembership[] = memberships.map(membership => ({
      membershipId: membership.id,
      role: this.formatRole(membership.role, membership.departmentAssignments[0]?.role),
      status: membership.status,
      organizationName: membership.organization.name,
      departmentNames: membership.departmentAssignments.map(assignment => assignment.department.name),
    }));
    
    await this.redis.set(cacheKey, JSON.stringify(formattedMemberships), this.CACHE_TTL);
    return formattedMemberships;
  }

  formatRole (role:'OWNER' | 'ADMIN' | 'MEMBER', departmentRole: 'MANAGER' | 'LEAD' | 'MEMBER'): 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD'{
    if(role === 'OWNER'){
      return 'OWNER';
    }

    return departmentRole || 'MEMBER';

  }
  async getMembershipByMembershipId(membershipId: string, userId: string): Promise<{ membershipId: string; role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD'; status: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED' | 'TERMINATED'; organizationId: string, slug: string } | null> {
    const membership = await this.prisma.membership.findUnique(
      {
        where:
          {
            id: membershipId,
            userId: userId
          },
        select:
          {
            id: true,
            departmentAssignments: {
              select: {
                role: true
              }
            },
            role: true,
            status: true,
            organizationId: true,
            organization: {
              select:{
                slug: true
              }
            }
          }
      }
    )

    if (!membership) {
      return null;
    }

    const role: 'OWNER' | 'MANAGER' | 'MEMBER' | 'LEAD' = membership.role === 'OWNER' ? 'OWNER' : membership.departmentAssignments[0]?.role || 'MEMBER';
    const formattedMembership = {
      membershipId: membership.id,
      role: role, // Default to MEMBER if no department assignments
      status: membership.status,
      organizationId: membership.organizationId,
      slug: membership.organization.slug
    };
    return formattedMembership;
  }
}
