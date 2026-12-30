
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';

import {
  MembershipStatus,
  ProjectStatus,
  DepartmentRole,
} from '@repo/database';

import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

import { CreateProjectDto } from './dto/create-project.dto';
import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
import { GetProjectsResponse } from '@repo/types';

@Injectable()
export class ProjectsService {
  private readonly logger = new Logger(ProjectsService.name);

  private readonly PROJECT_LIST_TTL = 120;

  private readonly projectSelect = {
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
        dueDate: 'asc' as const,
      },
    },
  } as const;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  // =====================================
  // CACHE KEY MANAGEMENT
  // =====================================

  private organizationProjectsKey(organizationId: string): string {
    return `org:${organizationId}:projects`;
  }

  private departmentProjectsKey(
    organizationId: string,
    departmentId: string,
  ): string {
    return `org:${organizationId}:department:${departmentId}:projects`;
  }

  // =====================================
  // CACHE HELPERS
  // =====================================

  private async getCached<T>(key: string): Promise<T | null> {
    try {
      return await this.redis.getJson<T>(key);
    } catch (error) {
      this.logger.warn(`Redis cache read failed: ${key}`);
      return null;
    }
  }

  private async setCached<T>(
    key: string,
    data: T,
  ): Promise<void> {
    try {
      await this.redis.setJson(
        key,
        data,
        this.PROJECT_LIST_TTL,
      );
    } catch (error) {
      this.logger.warn(`Redis cache write failed: ${key}`);
    }
  }

  private async invalidateCache(...keys: string[]): Promise<void> {
    try {
      await this.redis.del(...keys);
    } catch (error) {
      this.logger.error(
        `Project cache invalidation failed: ${keys.join(', ')}`,
      );
    }
  }

  private async invalidateProjectCaches(
    organizationId: string,
    departmentId: string,
  ): Promise<void> {
    await this.invalidateCache(
      this.organizationProjectsKey(organizationId),
      this.departmentProjectsKey(organizationId, departmentId),
    );
  }

  // =====================================
  // REUSABLE PROJECT QUERY
  // =====================================

  private async fetchProjects(
    where: {
      organizationId: string;
      departmentId?: string;
    },
  ): Promise<GetProjectsResponse[]> {
    const projects = await this.prisma.project.findMany({
      where,
      select: this.projectSelect,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return projects as GetProjectsResponse[];
  }

  // =====================================
  // CREATE PROJECT
  // =====================================

  async createProject(
    dto: CreateProjectDto,
    session: AuthSessionPayload,
  ) {
    const organizationId = session.membership.organizationId;
    const membershipId = session.membership.id;

    const startDate = dto.startDate
      ? new Date(dto.startDate)
      : null;

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : null;

    // Validate dates
    if (
      (startDate && Number.isNaN(startDate.getTime())) ||
      (dueDate && Number.isNaN(dueDate.getTime()))
    ) {
      throw new BadRequestException('Invalid project date.');
    }

    if (startDate && dueDate && dueDate < startDate) {
      throw new BadRequestException(
        'Due date cannot be earlier than the start date.',
      );
    }

    // Validate department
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

    // Find active department manager
    const departmentManager =
      await this.prisma.departmentMembership.findFirst({
        where: {
          role: DepartmentRole.MANAGER,
          departmentId: department.id,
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

    // Create project
    const project = await this.prisma.project.create({
      data: {
        name: dto.name.trim(),
        description: dto.description?.trim() || null,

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

    // Invalidate affected lists
    await this.invalidateProjectCaches(
      organizationId,
      department.id,
    );

    return project;
  }

  // =====================================
  // GET PROJECTS BY ORGANIZATION
  // =====================================

  async getProjects(
    session: AuthSessionPayload,
  ): Promise<GetProjectsResponse[]> {
    const organizationId = session.membership.organizationId;
    const role = session.membership.role;
    const departmentId = session.department?.id;

    const cacheKey = this.organizationProjectsKey(organizationId);

    // Try cache first
    let projects = await this.getCached<GetProjectsResponse[]>(
      cacheKey,
    );

    // Cache miss: query database
    if (projects === null) {
      projects = await this.fetchProjects({
        organizationId,
      });

      await this.setCached(cacheKey, projects);
    }

    // OWNER can access all organization projects
    if (role === 'OWNER') {
      return projects;
    }

    // Filter private projects according to department membership
    return projects.filter((project) => {
      if (project.visibility !== 'PRIVATE') {
        return true;
      }

      if (departmentId && project.department.id === departmentId) {
        return true;
      }

      return false;
    });
  }

  // =====================================
  // GET PROJECTS BY DEPARTMENT
  // =====================================

  async getProjectsByDepartment(
    session: AuthSessionPayload,
    departmentId: string,
  ): Promise<GetProjectsResponse[]> {
    const organizationId = session.membership.organizationId;
    const membershipId = session.membership.id;
    const role = session.membership.role;

    // Validate department
    const department = await this.prisma.department.findFirst({
      where: {
        id: departmentId,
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

    // Check department membership
    let isDepartmentMember = role === 'OWNER';

    if (!isDepartmentMember) {
      const membership =
        await this.prisma.departmentMembership.findFirst({
          where: {
            organizationId,
            departmentId,
            membershipId,
            membership: {
              status: MembershipStatus.ACTIVE,
            },
          },
          select: {
            id: true,
          },
        });

      isDepartmentMember = !!membership;
    }

    const cacheKey = this.departmentProjectsKey(
      organizationId,
      departmentId,
    );

    let projects = await this.getCached<GetProjectsResponse[]>(
      cacheKey,
    );

    if (projects === null) {
      projects = await this.fetchProjects({
        organizationId,
        departmentId,
      });

      await this.setCached(cacheKey, projects);
    }

    // Non-members can only see organization-visible projects
    if (!isDepartmentMember) {
      return projects.filter(
        (project) => project.visibility !== 'PRIVATE',
      );
    }

    return projects;
  }

  async updateProject(
    session: AuthSessionPayload,
    projectId: string,
    updateData: Partial<CreateProjectDto>,
  ) {
    const organizationId = session.membership.organizationId;
    const membershipId = session.membership.id;

    // Validate project existence and ownership
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
      },
      select: {
        id: true,
        departmentId: true,
        createdByMembershipId: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found.');
    }

    // Only the creator or an OWNER can update the project
    if (
      project.createdByMembershipId !== membershipId &&
      session.membership.role !== 'OWNER'
    ) {
      throw new ForbiddenException(
        'You do not have permission to update this project.',
      );
    }

    // Validate department if it's being updated
    if (updateData.departmentId) {
      const department = await this.prisma.department.findFirst({
        where: {
          id: updateData.departmentId,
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
    }

    // Validate dates if they're being updated
    let startDate = updateData.startDate
      ? new Date(updateData.startDate)
      : null;

    let dueDate = updateData.dueDate
      ? new Date(updateData.dueDate)
      : null;

    if (
      (startDate && Number.isNaN(startDate.getTime())) ||
      (dueDate && Number.isNaN(dueDate.getTime()))
    ) {
      throw new BadRequestException('Invalid project date.');
    }

    if (startDate && dueDate && dueDate < startDate) {
      throw new BadRequestException(
        'Due date cannot be earlier than the start date.',
      );
    }

    // Update project
    const updatedProject = await this.prisma.project.update({
      where: { id: projectId },
      data: {
        ...updateData,
        startDate,
        dueDate,
      },
      select: this.projectSelect,
    });

    // Invalidate affected caches
    await this.invalidateProjectCaches(
      organizationId,
      project.departmentId,
    );

    return updatedProject;
  }
}
