import {
  ConflictException,
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MembershipsService } from '../memberships/memberships.service';
import type { GetDepartmentResponse } from '@repo/types';

import { RedisService } from '../redis/redis.service';
import { DepartmentRole, MembershipStatus, Prisma } from '@repo/database';
import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
import { CacheKeysService } from '../common/keys/cache-keys.service';
@Injectable()
export class DepartmentService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly membershipService: MembershipsService,
    private readonly redisService: RedisService,
    private readonly cacheKeys: CacheKeysService,
  ) {}

  private isUniqueConstraintError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    );
  }
  // create a new department
  private generateUniqueName(
    requestedName: string,
    existingNames: string[],
  ): string {
    const names = new Set(existingNames.map((name) => name.toLowerCase()));

    if (!names.has(requestedName.toLowerCase())) {
      return requestedName;
    }

    let suffix = 2;

    while (names.has(`${requestedName} (${suffix})`.toLowerCase())) {
      suffix++;
    }

    return `${requestedName} (${suffix})`;
  }

  async createDepartment(
    name: string,
    organizationId: string,
    ownerId: string,
  ) {
    const normalizedName = name.trim();

    if (!normalizedName) {
      throw new ConflictException('Department name cannot be empty');
    }

    // 1. Validate membership
    const isMember = await this.membershipService.validateMembership(
      ownerId,
      organizationId,
    );

    if (!isMember) {
      throw new ForbiddenException('You are not a member of this organization');
    }

    // 2. Validate organization and ownership
    const organization = await this.prismaService.organization.findFirst({
      where: {
        organizationId,
        isActive: true,
      },
      select: {
        createdByUserId: true,
      },
    });

    if (!organization) {
      throw new NotFoundException('Organization not found or not active');
    }

    if (organization.createdByUserId !== ownerId) {
      throw new ForbiddenException(
        'You are not authorized to create departments',
      );
    }

    // 3. Retry if another request creates the same name concurrently
    for (let attempt = 0; attempt < 5; attempt++) {
      const existingDepartments = await this.prismaService.department.findMany({
        where: {
          organizationId,
          OR: [
            {
              name: {
                equals: normalizedName,
                mode: 'insensitive',
              },
            },
            {
              name: {
                startsWith: `${normalizedName} (`,
                mode: 'insensitive',
              },
            },
          ],
        },
        select: {
          name: true,
        },
      });

      const uniqueName = this.generateUniqueName(
        normalizedName,
        existingDepartments.map((department) => department.name),
      );

      try {
        return await this.prismaService.department.create({
          data: {
            name: uniqueName,
            organizationId,
          },
        });
      } catch (error: unknown) {
        if (this.isUniqueConstraintError(error)) {
          continue;
        }

        throw error;
      }
    }

    throw new ConflictException(
      'Unable to generate a unique department name. Please try again.',
    );
  }

  async changeDepartmentName(
    departmentId: string,
    newName: string,
    ownerId: string,
    organizationId,
  ) {
    const isOwner = await this.membershipService.validateMembership(
      ownerId,
      organizationId,
    );

    if (!isOwner) {
      throw new ConflictException('You are not a member of this organization');
    }

    const existingDepartment = await this.prismaService.department.findFirst({
      where: {
        id: departmentId,
      },
    });

    if (!existingDepartment) {
      throw new NotFoundException('Department not found');
    }

    if (existingDepartment.isActive === false) {
      throw new ConflictException('Department is not active');
    }

    return this.prismaService.department.update({
      where: {
        id: departmentId,
      },
      data: {
        name: newName,
      },
    });
  }

  async saveDepartmentStatus(departmentId: string, isActive: boolean) {
    return await this.redisService.set(
      this.cacheKeys.deparmentStatusKey(departmentId),
      isActive.toString(),
    );
  }

  async activateDepartment(
    organizationId: string,
    departmentId: string,
    ownerId: string,
  ) {
    const isAuthorized = await this.prismaService.organization.findFirst({
      where: {
        organizationId: organizationId,
        isActive: true,
      },
      select: {
        createdByUserId: true,
      },
    });

    if (!isAuthorized) {
      throw new NotFoundException('Organization not found or not active');
    }

    if (isAuthorized.createdByUserId !== ownerId) {
      throw new ConflictException('You are not the owner of this organization');
    }

    await this.saveDepartmentStatus(departmentId, true);

    return this.prismaService.department.update({
      where: { id: departmentId },
      data: { isActive: true },
    });
  }

  async deactivateDepartment(
    organizationId: string,
    departmentId: string,
    ownerId: string,
  ) {
    const isAuthorized = await this.prismaService.organization.findFirst({
      where: {
        organizationId: organizationId,
        isActive: true,
      },
      select: {
        createdByUserId: true,
      },
    });

    if (!isAuthorized) {
      throw new NotFoundException('Organization not found or not active');
    }

    if (isAuthorized.createdByUserId !== ownerId) {
      throw new ConflictException('You are not the owner of this organization');
    }

    return this.prismaService.$transaction(async (tx) => {
      const department = await tx.department.findFirst({
        where: {
          id: departmentId,
          organizationId,
          isActive: true,
        },
      });

      if (!department) {
        throw new NotFoundException('Department not found');
      }

      await tx.invitation.updateMany({
        where: {
          departmentId,
          organizationId,
          status: 'PENDING',
        },
        data: {
          status: 'REVOKED',
          revokedAt: new Date(),
        },
      });

      await this.saveDepartmentStatus(departmentId, false);
      return tx.department.update({
        where: { id: departmentId },
        data: { isActive: false },
      });
    });
  }

  async getDepartmentByOwner(
    ownerId: string,
    organizationId: string,
  ): Promise<GetDepartmentResponse[] | null> {
    const isOwner = await this.membershipService.validateMembership(
      ownerId,
      organizationId,
    );

    if (!isOwner) {
      throw new ConflictException('You are not a member of this organization');
    }

    const department = await this.prismaService.department.findMany({
      where: {
        organizationId,
      },
      select: {
        id: true,
        name: true,
        assignments: {
          select: {
            membershipId: true,
            role: true,
          },
        },
        isActive: true,
        createdAt: true,
      },
    });

    if (!department || department.length === 0) {
      return [];
      throw new NotFoundException('No departments found for this organization');
    }

    const formattedDepartments: GetDepartmentResponse[] = department.map(
      (dept) => ({
        id: dept.id,
        name: dept.name,
        assignments: dept.assignments.map((assignment) => ({
          membershipId: assignment.membershipId,
          role: assignment.role,
        })),
        isActive: dept.isActive,
        createdAt: dept.createdAt.toISOString(),
      }),
    );
    return formattedDepartments;
  }

  async getDepartmentByMembershipId(
    membershipId: string,
  ): Promise<{ id: string; role: DepartmentRole; isActive: boolean } | null> {
    const department = await this.prismaService.departmentMembership.findFirst({
      where: {
        membershipId: membershipId,
      },
      select: {
        role: true,
        department: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
    });

    if (!department) {
      return null;
    }

    return {
      id: department.department.id,
      role: department.role,
      isActive: department.department.isActive,
    };
  }

  async isDepartmentActive(departmentId?: string): Promise<boolean> {
    if (!departmentId) {
      return true; // If no departmentId is provided, consider it active
    }

    const cachedStatus = await this.redisService.get(
      this.cacheKeys.deparmentStatusKey(departmentId),
    );
    if (cachedStatus !== null) {
      return cachedStatus === 'true';
    }
    const department = await this.prismaService.department.findUnique({
      where: {
        id: departmentId,
      },
      select: {
        isActive: true,
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found');
    }

    await this.saveDepartmentStatus(departmentId, department.isActive);

    return department.isActive;
  }
}
