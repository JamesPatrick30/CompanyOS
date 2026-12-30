import { Injectable } from '@nestjs/common';

import {
  PermissionScope,
  PermissionMetadata,
} from '../common/decorators/permissions';

import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';

import {
  ORGANIZATION_PERMISSIONS,
  DEPARTMENT_PERMISSIONS,
} from './role-permission';
import type { MembershipsResponse } from '@repo/types';
interface PermissionRequest {
  params?: Record<string, unknown>;
  body?: Record<string, unknown>;
  user?: Record<any, any>; // Adjusted to allow any type for user property
}

import { RedisService } from '../redis/redis.service';
import { CacheKeysService } from '../common/keys/cache-keys.service';
import { PrismaService } from '../prisma/prisma.service';
import { DepartmentRole, MembershipStatus } from '@repo/database';
@Injectable()
export class PermissionResolverService {
  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
    private readonly cacheKeys: CacheKeysService,
  ) {}

  CACHE_TTL = 60 * 5; // 5 minutes

  async hasPermissions(
    user: AuthSessionPayload,
    metadata: PermissionMetadata,
    request: PermissionRequest,
  ): Promise<boolean> {
    const { scope, permissions } = metadata;

    const membership = await this.getMembershipByMembershipId(user);

    console.log('Membership:', membership);
    if (!membership || membership.status !== MembershipStatus.ACTIVE) {
      return false;
    }

    if (membership.role === 'OWNER') {
      console.log('User is OWNER, granting all permissions.');
      return true;
    }
    const organizationPermissions =
      ORGANIZATION_PERMISSIONS[membership.role];

    // Organization-level authorization.
    if (scope === PermissionScope.ORGANIZATION) {
      return this.hasAllPermissions(
        organizationPermissions,
        permissions,
      );
    }

    // OWNER and ADMIN have organization-wide access
    // for organization-or-department operations.
    if (
      scope === PermissionScope.ORGANIZATION_OR_DEPARTMENT &&
      ['OWNER', 'ADMIN'].includes(membership.role)
    ) {
      return this.hasAllPermissions(
        organizationPermissions,
        permissions,
      );
    }

    // Department-level authorization.
    if (
      scope === PermissionScope.DEPARTMENT ||
      scope === PermissionScope.ORGANIZATION_OR_DEPARTMENT
    ) {
      return this.hasDepartmentPermissions(
        membership.membershipId,
        membership.organizationId,
        request,
        permissions,
      );
    }

    return false;
  }

  private async hasDepartmentPermissions(
    membershipId: string,
    organizationId: string,
    request: PermissionRequest,
    permissions: PermissionMetadata['permissions'],
  ): Promise<boolean> {

    const departmentId = request.user?.department?.id;

    if (!departmentId) {
      return false;
    }

    const departmentRole = await this.getDepartmentRole(
      membershipId,
      departmentId,
      organizationId,
    );

    if (!departmentRole) {
      return false;
    }

    const departmentPermissions =
      DEPARTMENT_PERMISSIONS[departmentRole];

    return this.hasAllPermissions(
      departmentPermissions,
      permissions,
    );
  }

  private hasAllPermissions(
    rolePermissions: readonly string[] | undefined,
    requiredPermissions: readonly string[],
  ): boolean {
    if (!rolePermissions) {
      console.warn('Role permissions are undefined. This may indicate a misconfiguration.');
      return false;
    }

    return requiredPermissions.every((permission) =>
      rolePermissions.includes(permission),
    );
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

  async getDepartmentRole(
    membershipId: string,
    departmentId: string,
    organizationId: string,
  ): Promise<DepartmentRole | null> {
    const CacheData = await this.redis.get(
      this.cacheKeys.departmentRoleKey(membershipId, departmentId),
    );
    if (CacheData) {
      return (await JSON.parse(CacheData)) as DepartmentRole;
    }
    const assignment = await this.prisma.departmentMembership.findFirst({
      where: {
        membershipId,
        departmentId,
        organizationId,

        // The organization membership must be active.
        membership: {
          status: MembershipStatus.ACTIVE,
        },

        // The department must be active.
        department: {
          isActive: true,
        },
      },
      select: {
        role: true,
      },
    });

    if (assignment) {
      await this.redis.set(
        this.cacheKeys.departmentRoleKey(membershipId, departmentId),
        JSON.stringify(assignment.role),
      );
    } else {
      await this.redis.set(
        this.cacheKeys.departmentRoleKey(membershipId, departmentId),
        JSON.stringify(null),
      );
    }
    return assignment?.role ?? null;
  }
}
