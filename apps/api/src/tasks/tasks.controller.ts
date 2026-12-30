import { Controller, Get, Param, Patch, Query, UseGuards, Body, Post, Delete } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CurrentUser } from '../common/decorators/user';
import type { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from '../auth/guards/permission.guard';
import { Permission } from '../permissions/permission.enum';
import { PermissionScope, RequirePermissions } from '../common/decorators/permissions';
import { Task, TaskStatus } from '@repo/database';
import { UpdateStatusDto } from './dto/updateStatus.dto';
import { CreateTaskInputDto } from './dto/createTask.dto';
import { UpdateTaskDto } from './dto/updateTask.dto';
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('tasks')
export class TasksController {
    constructor(
        private readonly tasksService: TasksService
    ) {}

    @Get()
    @RequirePermissions(
        PermissionScope.ORGANIZATION_OR_DEPARTMENT,
        Permission.TASK_READ,
    )
    async getTasks(@CurrentUser() user: AuthSessionPayload) {
        return await this.tasksService.getMyTasks(user);
    }

    // ==================================================
    // Get Organization Tasks
    // ==================================================
    @Get('organization-tasks')
    @RequirePermissions(
        PermissionScope.ORGANIZATION,
        Permission.TASK_READ,
    )
    async getOrganizationTasks(@CurrentUser() user: AuthSessionPayload) {
        return await this.tasksService.getTasksByOrganization(user);
    }

    // ==================================================
    // Get Project Tasks
    // ==================================================
    @Get('project')
    @RequirePermissions(
        PermissionScope.ORGANIZATION_OR_DEPARTMENT,
        Permission.TASK_READ,
    )
    async getProjectTasks(
        @CurrentUser() user: AuthSessionPayload,
        @Query('projectId') projectId: string,
    ) {
        return this.tasksService.getTasksByProjectId(projectId, user);
    }

    // ==================================================
    // Create Task
    // ==================================================
    @Post()
    @RequirePermissions(
        PermissionScope.ORGANIZATION_OR_DEPARTMENT,
        Permission.TASK_CREATE,
    )
    async createTask(
        @CurrentUser() user: AuthSessionPayload,
        @Body() task: CreateTaskInputDto,
    ) {
        return this.tasksService.createTask(task, user);
    }

    // ==================================================
    // Update Task Status
    // ==================================================
    @Patch(':id/status')
    @RequirePermissions(
        PermissionScope.ORGANIZATION_OR_DEPARTMENT,
        Permission.TASK_UPDATE_STATUS,
    )
    async updateTaskStatus(
        @CurrentUser() user: AuthSessionPayload,
        @Param('id') taskId: string,
        @Body() status: UpdateStatusDto,
    ) {
        return this.tasksService.updateTaskStatus(taskId, status.status, user);
    }

    // ==================================================
    // Update Task
    // ==================================================
    @Patch(':taskId')
    @RequirePermissions(
        PermissionScope.ORGANIZATION_OR_DEPARTMENT,
        Permission.TASK_UPDATE,
    )
    async updateTask(
        @CurrentUser() user: AuthSessionPayload,
        @Param('taskId') taskId: string,
        @Body() task: UpdateTaskDto,
    ) {
        return this.tasksService.updateTask(taskId, task, user);
    }

    // ==================================================
    // Delete Task
    // ==================================================

    @Delete(':taskId')
    @RequirePermissions(
        PermissionScope.ORGANIZATION_OR_DEPARTMENT,
        Permission.TASK_DELETE,
    )
    async deleteTask(
        @CurrentUser() user: AuthSessionPayload,
        @Param('taskId') taskId: string,
    ) {
        return this.tasksService.deleteTask(taskId, user);
    }
}
