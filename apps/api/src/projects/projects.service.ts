import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import {
  MembershipStatus,
  ProjectStatus,
  DepartmentRole,
} from '@repo/database';

import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';

import { GetProjectsResponse } from '@repo/types';
@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProject(dto: CreateProjectDto, session: AuthSessionPayload) {
    const organizationId = session.membership.organizationId;
    const membershipId = session.membership.id;

    const startDate = dto.startDate ? new Date(dto.startDate) : null;

    const dueDate = dto.dueDate ? new Date(dto.dueDate) : null;

    // 1. Validate dates
    if (startDate && dueDate && dueDate < startDate) {
      throw new BadRequestException(
        'Due date cannot be earlier than the start date.',
      );
    }

    // 2. Validate department
    const department = await this.prisma.department.findFirst({
      where: {
        id: dto.departmentId,
        organizationId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (!department) {
      throw new NotFoundException('Department not found.');
    }

    // 3. Validate project manager
    // find manager of the department
    const departmentManager = await this.prisma.departmentMembership.findFirst({
      where: {
        role: DepartmentRole.MANAGER,
        departmentId: dto.departmentId,
        organizationId,
        membership: {
          status: MembershipStatus.ACTIVE,
        },
      },
      select: {
        membershipId: true,
      },
    });

    if (!departmentManager) {
      throw new NotFoundException(
        'No active manager found for the department.',
      );
    }

    // 4. Create project
    return this.prisma.project.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim(),

        organizationId,
        departmentId: department.id,

        managerMembershipId: departmentManager.membershipId,
        createdByMembershipId: membershipId,

        status: ProjectStatus.PLANNING,
        visibility: dto.visibility,

        startDate,
        dueDate,
      },
    });
  }

  async getProjects(
    session: AuthSessionPayload
  ): Promise<GetProjectsResponse[]> {
    const organizationId = session.membership.organizationId;

    const role = session.membership.role;

    const projects = await this.prisma.project.findMany({
      where: {
        organizationId,
      },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
        visibility: true,
        startDate: true,
        dueDate: true,
        createdAt: true,
        updatedAt: true,

        department: {
          select: {
            id: true,
            name: true,
          },
        },

        tasks: {
          select: {
            id: true,
            title: true,
            priority: true,
            status: true,
            dueDate: true,
            createdAt: true,
          },
          orderBy: {
            dueDate: 'asc',
          },
        },
      },
    });

    const filteredProjects = projects.filter((project) => {
      if (role === 'OWNER') {
        return true;
      }
      if(project.visibility != 'PRIVATE') {
        return true;
      }
    });
    return filteredProjects;
  }

  async getProjectsByDepartment(
    session: AuthSessionPayload,
    departmentId: string,
  ): Promise<GetProjectsResponse[]> {
    const organizationId = session.membership.organizationId;

    const projects = await this.prisma.project.findMany({
      where: {
        organizationId,
        departmentId,
      },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
        visibility: true,
        startDate: true,
        dueDate: true,
        createdAt: true,
        updatedAt: true,

        department: {
          select: {
            id: true,
            name: true,
          },
        },

        tasks: {
          select: {
            id: true,
            title: true,
            priority: true,
            status: true,
            dueDate: true,
            createdAt: true,
          },
          orderBy: {
            dueDate: 'asc',
          },
        },
      },
    });

    return projects;
  }
}
