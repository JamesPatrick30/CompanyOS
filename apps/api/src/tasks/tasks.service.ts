
import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,

  BadRequestException,
} from '@nestjs/common';


import {
  MembershipRole,
  MembershipStatus,
} from '@repo/database';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';

import type { Task, TaskStatus } from '@repo/database';
import { CreateTaskInput, UpdateTaskInput, TaskListItem } from '@repo/types';


@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  private readonly TASK_TTL = 300;
  private readonly TASK_LIST_TTL = 120;

  constructor(
    private readonly prisma: PrismaService,
    private readonly redisService: RedisService,
  ) {}

  // =====================================
  // CACHE KEY MANAGEMENT
  // =====================================

  private taskKey(organizationId: string, taskId: string): string {
    return `org:${organizationId}:task:${taskId}`;
  }

  private organizationTasksKey(organizationId: string): string {
    return `org:${organizationId}:tasks`;
  }

  private assigneeTasksKey(
    organizationId: string,
    membershipId: string,
  ): string {
    return `org:${organizationId}:assignee:${membershipId}:tasks`;
  }

  // =====================================
  // CACHE HELPERS
  // =====================================

  private async getCached<T>(key: string): Promise<T | null> {
    try {
      return await this.redisService.getJson<T>(key);
    } catch (error) {
      this.logger.warn(`Cache read failed for ${key}: ${String(error)}`);
      return null;
    }
  }

  private async setCached<T>(
    key: string,
    value: T,
    ttl: number,
  ): Promise<void> {
    try {
      await this.redisService.setJson(key, value, ttl);
    } catch (error) {
      this.logger.warn(`Cache write failed for ${key}: ${String(error)}`);
    }
  }

  private async invalidateKeys(...keys: string[]): Promise<void> {
    if (keys.length === 0) return;

    try {
      await this.redisService.del(...keys);
    } catch (error) {
      this.logger.error(
        `Cache invalidation failed for keys: ${keys.join(', ')}`,
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  private async invalidateTaskCaches(
    organizationId: string,
    taskId: string,
    assigneeIds: (string | null)[],
  ): Promise<void> {
    const keys = new Set<string>([
      this.taskKey(organizationId, taskId),
      this.organizationTasksKey(organizationId),
    ]);

    for (const assigneeId of assigneeIds) {
      if (assigneeId) {
        keys.add(this.assigneeTasksKey(organizationId, assigneeId));
      }
    }

    await this.invalidateKeys(...keys);
  }

  // =====================================
  // CREATE TASK
  // =====================================

  async createTask(
    data: CreateTaskInput,
    user: AuthSessionPayload,
  ) {
    const organizationId = user.membership.organizationId;

    if (data.assigneeMembershipId) {
      const assignee = await this.prisma.membership.findFirst({
        where: {
          id: data.assigneeMembershipId,
          organizationId,
          status: 'ACTIVE',
        },
        select: { id: true },
      });

      if (!assignee) {
        throw new BadRequestException(
          'Assignee does not belong to this organization or is inactive',
        );
      }
    }

    const task = await this.prisma.task.create({
      data: {
        organizationId,
        projectId: data.projectId ?? null,
        createdByMembershipId: user.membership.id,
        priority: data.priority,
        title: data.title,
        description: data.description ?? null,
        assigneeMembershipId: data.assigneeMembershipId ?? null,
        dueDate: data.dueDate
          ? new Date(`${data.dueDate}T00:00:00.000Z`)
          : null,
      },
    });

    await this.invalidateTaskCaches(
      organizationId,
      task.id,
      [task.assigneeMembershipId],
    );

    // No need to cache immediately.
    // Let the first read populate the cache.

    return task;
  }

  // =====================================
  // GET TASK BY ID
  // =====================================

  async getTaskById(
    taskId: string,
    user: AuthSessionPayload,
  ) {
    const organizationId = user.membership.organizationId;
    const cacheKey = this.taskKey(organizationId, taskId);

    const cachedTask = await this.getCached<
      Awaited<ReturnType<typeof this.prisma.task.findFirst>>
    >(cacheKey);

    if (cachedTask !== null) {
      return cachedTask;
    }

    const task = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        organizationId,
      },
    });

    if (task) {
      await this.setCached(cacheKey, task, this.TASK_TTL);
    }

    return task;
  }

  // =====================================
  // GET TASKS BY ORGANIZATION
  // =====================================

  async getTasksByOrganization(
    user: AuthSessionPayload,
  ): Promise<TaskListItem[]> {
    const organizationId = user.membership.organizationId;
    const cacheKey = this.organizationTasksKey(organizationId);

    // 1. Check Redis cache
    const cachedTasks = await this.getCached<TaskListItem[]>(cacheKey);

    if (cachedTasks !== null) {
      return cachedTasks;
    }

    // 2. Fetch tasks with required relations
    const tasks = await this.prisma.task.findMany({
      where: {
        organizationId,
      },
      include: {
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        assignee: {
          select: {
            id: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
        createdBy: {
          select: {
            id: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // 3. Map Prisma records to frontend response
    const result: TaskListItem[] = tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,

      status: task.status,
      priority: task.priority,

      project: task.project
        ? {
            id: task.project.id,
            name: task.project.name,
          }
        : null,

      assignee: task.assignee
        ? {
            membershipId: task.assignee.id,
            name: task.assignee.user.name,
          }
        : null,

      createdBy: {
        membershipId: task.createdBy.id,
        name: task.createdBy.user.name,
      },

      dueDate: task.dueDate?.toISOString() ?? null,
      completedAt: task.completedAt?.toISOString() ?? null,

      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    }));

    // 4. Cache the mapped response
    await this.setCached(
      cacheKey,
      result,
      this.TASK_LIST_TTL,
    );

    return result;
  }


  // =====================================
  // GET TASKS (GENERAL)
  // =====================================
  async getMyTasks(user: AuthSessionPayload): Promise<TaskListItem[]> {
    const assigneeMembershipId = user.membership.id;

    const tasks = await this.getTasksByAssigneeMembershipId(
      assigneeMembershipId,
      user,
    );

    return tasks;
  }

  // =====================================
  // GET TASKS BY ASSIGNEE
  // =====================================

  async getTasksByAssigneeMembershipId(
    assigneeMembershipId: string | undefined,
    user: AuthSessionPayload,
  ): Promise<TaskListItem[]> {
    const { organizationId, role, id: currentMembershipId } =
      user.membership;

    const canViewAllTasks =
      role === MembershipRole.OWNER ||
      role === MembershipRole.ADMIN;

    // Members can only view their own assigned tasks.
    // Owners and admins can view all tasks or filter by assignee.
    if (
      !canViewAllTasks &&
      assigneeMembershipId &&
      assigneeMembershipId !== currentMembershipId
    ) {
      throw new ForbiddenException('You cannot view another member\'s tasks');
    }

    const effectiveAssigneeId = canViewAllTasks
      ? assigneeMembershipId
      : currentMembershipId;

    // Validate the requested assignee.
    if (effectiveAssigneeId) {
      const assignee = await this.prisma.membership.findFirst({
        where: {
          id: effectiveAssigneeId,
          organizationId,
          status: MembershipStatus.ACTIVE,
        },
        select: { id: true },
      });

      if (!assignee) {
        throw new NotFoundException('Assignee not found');
      }
    }

    // Different cache keys for all tasks and assignee-specific tasks.
    const cacheKey = effectiveAssigneeId
      ? this.assigneeTasksKey(organizationId, effectiveAssigneeId)
      : `tasks:${organizationId}:all`;

    const cachedTasks = await this.getCached<TaskListItem[]>(cacheKey);

    if (cachedTasks !== null) {
      return cachedTasks;
    }

    const tasks = await this.prisma.task.findMany({
      where: {
        organizationId,
        ...(effectiveAssigneeId && {
          assigneeMembershipId: effectiveAssigneeId,
        }),
      },

      orderBy: {
        createdAt: 'desc',
      },

      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,

        dueDate: true,
        completedAt: true,
        createdAt: true,
        updatedAt: true,

        project: {
          select: {
            id: true,
            name: true,
            department: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },

        assignee: {
          select: {
            id: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },

        createdBy: {
          select: {
            id: true,
            user: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    const result: TaskListItem[] = tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,

      project: task.project,

      assignee: task.assignee
      ? {
          membershipId: task.assignee.id,
          name: task.assignee.user.name,
        }
      : null,

      createdBy: {
        membershipId: task.createdBy.id,
        name: task.createdBy.user.name,
      },

      dueDate: task.dueDate?.toISOString() ?? null,
      completedAt: task.completedAt?.toISOString() ?? null,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    }));

    await this.setCached(cacheKey, result, this.TASK_LIST_TTL);

    return result;
  }

  // =====================================
  // Get project tasks
  // =====================================

  async getTasksByProjectId(projectId: string, user: AuthSessionPayload) {
    const organizationId = user.membership.organizationId;

    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        organizationId,
      },
      select: { id: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    const tasks = await this.prisma.task.findMany({
      where: {
        organizationId,
        projectId,
      },
      orderBy: { createdAt: 'desc' },
    });

    return tasks;
  }

  // =====================================
  // UPDATE TASK
  // =====================================

  async updateTask(
    taskId: string,
    data: UpdateTaskInput,
    user: AuthSessionPayload,
  ): Promise<Task> {
    const organizationId = user.membership.organizationId;

    const existingTask = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        organizationId,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    if (data.assigneeMembershipId) {
      const assignee = await this.prisma.membership.findFirst({
        where: {
          id: data.assigneeMembershipId,
          organizationId,
          status: 'ACTIVE',
        },
        select: { id: true },
      });

      if (!assignee) {
        throw new BadRequestException(
          'Assignee does not belong to this organization or is inactive',
        );
      }
    }

    const updateData = {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && {
        description: data.description,
      }),
      ...(data.assigneeMembershipId !== undefined && {
        assigneeMembershipId: data.assigneeMembershipId,
      }),
      ...(data.dueDate !== undefined && {
        dueDate: data.dueDate,
      }),

      ...(data.projectId !== undefined && {
        projectId: data.projectId,
      }),

      ...(data.priority !== undefined && {
        priority: data.priority,
      }),
    };

    const updatedTask = await this.prisma.$transaction(async (tx) => {
      const result = await tx.task.updateMany({
        where: {
          id: taskId,
          organizationId,
        },
        data: updateData,
      });

      if (result.count === 0) {
        throw new NotFoundException('Task not found');
      }

      return tx.task.findFirstOrThrow({
        where: {
          id: taskId,
          organizationId,
        },
      });
    });

    await this.invalidateTaskCaches(
      organizationId,
      taskId,
      [
        existingTask.assigneeMembershipId,
        updatedTask.assigneeMembershipId,
      ],
    );

    return updatedTask;
  }

  // =====================================
  // UPDATE TASK STATUS
  // =====================================

  async updateTaskStatus(
    taskId: string,
    status: TaskStatus,
    user: AuthSessionPayload,
  ): Promise<Task> {
    const organizationId = user.membership.organizationId;

    const existingTask = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        organizationId,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    const updatedTask = await this.prisma.$transaction(async (tx) => {
      const result = await tx.task.updateMany({
        where: {
          id: taskId,
          organizationId,
        },
        data: {
          status,
        },
      });

      if (result.count === 0) {
        throw new NotFoundException('Task not found');
      }

      return tx.task.findFirstOrThrow({
        where: {
          id: taskId,
          organizationId,
        },
      });
    });

    await this.invalidateTaskCaches(
      organizationId,
      taskId,
      [
        existingTask.assigneeMembershipId,
        updatedTask.assigneeMembershipId,
      ],
    );

    return updatedTask;
  }

  // =====================================
  // DELETE TASK
  // =====================================

  async deleteTask(
    taskId: string,
    user: AuthSessionPayload,
  ) {
    const organizationId = user.membership.organizationId;

    const existingTask = await this.prisma.task.findFirst({
      where: {
        id: taskId,
        organizationId,
      },
      select: {
        id: true,
        assigneeMembershipId: true,
      },
    });

    if (!existingTask) {
      throw new NotFoundException('Task not found');
    }

    const deleted = await this.prisma.task.deleteMany({
      where: {
        id: taskId,
        organizationId,
      },
    });

    if (deleted.count === 0) {
      throw new NotFoundException('Task not found');
    }

    await this.invalidateTaskCaches(
      organizationId,
      taskId,
      [existingTask.assigneeMembershipId],
    );

    return {
      message: 'Task deleted successfully',
    };
  }
}
