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

    // Always validate the current organization membership.
    const membership = await this.getMembershipByMembershipId(user);

    if (!membership) {
      return false;
    }

    // Organization-level authorization.
    const organizationPermissions = ORGANIZATION_PERMISSIONS[membership.role];

    if (scope === PermissionScope.ORGANIZATION) {
      return this.hasAllPermissions(organizationPermissions, permissions);
    }

    // Department-level authorization.
    if (scope === PermissionScope.DEPARTMENT) {
      return this.hasDepartmentPermissions(
        membership.membershipId,
        user.membership.organizationId,
        request,
        permissions,
      );
    }

    // Either organization OR department authorization.
    if (scope === PermissionScope.ORGANIZATION_OR_DEPARTMENT) {
      // OWNER/ADMIN can perform the operation organization-wide.
      if (this.hasAllPermissions(organizationPermissions, permissions)) {
        return true;
      }

      // Otherwise, check the user's role in the target department.
      return this.hasDepartmentPermissions(
        membership.membershipId,
        user.membership.organizationId,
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
    // const departmentId =
    //   request.params?.departmentId ?? request.body?.departmentId;

    const departmentId = request?.user?.department.id

    if (typeof departmentId !== 'string' || !departmentId) {
      console.warn('Department ID is missing or invalid in request:', request);
      return false;
    }

    const departmentRole = await this.getDepartmentRole(
      membershipId,
      departmentId,
      organizationId,
    );

    console.log('Checking department permissions for membershipId:', membershipId, 'departmentId:', departmentId, 'organizationId:', organizationId, 'departmentRole:', departmentRole);
    if (!departmentRole) {
      console.warn('No department role found for membershipId:', membershipId, 'departmentId:', departmentId, 'organizationId:', organizationId);
      return false;
    }

    const departmentPermissions = DEPARTMENT_PERMISSIONS[departmentRole];
      console.log('Checking department permissions for membershipId:', membershipId, 'organizationId:', organizationId, 'departmentId:', departmentId, 'required permissions:', permissions, departmentRole);

    return this.hasAllPermissions(departmentPermissions, permissions);
  }

  private hasAllPermissions(
    rolePermissions: readonly string[] | undefined,
    requiredPermissions: readonly string[],
  ): boolean {
    if (!rolePermissions) {
      console.warn('Role permissions are undefined. This may indicate a misconfiguration.');
      return false;
    }

    console.log('Checking permissions. Role permissions:', rolePermissions, 'Required permissions:', requiredPermissions);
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
