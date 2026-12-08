import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MembershipsService } from '../memberships/memberships.service';
@Injectable()
export class DepartmentService {
  constructor(private readonly prismaService: PrismaService, private readonly membershipService: MembershipsService) {}

  // create a new department
    async createDepartment(name: string, organizationId: string, ownerId: string) {

      const isOwner = await this.membershipService.validateMembership(ownerId, organizationId);

      if (!isOwner) {
        throw new ConflictException('You are not a member of this organization');
      }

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

        const existingDepartment = await this.prismaService.department.count({
            where: {
                name,
                organizationId,
            },
        });

        if (existingDepartment > 0) {
          const newName = `${name} (${existingDepartment + 1})`;
          return this.prismaService.department.create({
              data: {
                  name: newName,
                  organizationId,
              },
          });
        }

        return this.prismaService.department.create({
            data: {
                name,
                organizationId,
            },
        });
    }

    async changeDepartmentName(departmentId: string, newName: string, ownerId: string, organizationId) {

      const isOwner = await this.membershipService.validateMembership(ownerId, organizationId);

      if (!isOwner) {
        throw new ConflictException('You are not a member of this organization');
      }

      const existingDepartment = await this.prismaService.department.findFirst({
          where: {
              name: newName,
              id: {
                  not: departmentId,
              },
          },
      });

      if (!existingDepartment) {
        throw new NotFoundException('Department not found');
      }

      if (existingDepartment.isActive === false) {
        throw new ConflictException('Department is not active');
      }
      
      if (existingDepartment) {
          throw new ConflictException('Department name already exists');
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

    async deactivateDepartment(
      organizationId: string,
      departmentId: string,
      ownerId: string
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

        return tx.department.update({
          where: { id: departmentId },
          data: { isActive: false },
        });
      });
    }
}
