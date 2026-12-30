import { Controller, Post, Body, Get, Param, Patch } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { PermissionsGuard } from '../auth/guards/permission.guard';
import { UseGuards } from '@nestjs/common';
import { Permission } from '../permissions/permission.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  PermissionScope,
  RequirePermissions,
} from '../common/decorators/permissions';
import { CreateProjectDto } from './dto/create-project.dto';
import { CurrentUser } from '../common/decorators/user';
import type { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
@UseGuards(JwtAuthGuard, PermissionsGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @RequirePermissions(
    PermissionScope.ORGANIZATION_OR_DEPARTMENT,
    Permission.PROJECT_CREATE,
  )
  async createProject(
    @Body() dto: CreateProjectDto,
    @CurrentUser() user: AuthSessionPayload,
  ) {
    return this.projectsService.createProject(dto, user);
  }

  @Get()
  @RequirePermissions(
    PermissionScope.DEPARTMENT,
    Permission.PROJECT_READ,
  )
  async getProjects(@CurrentUser() user: AuthSessionPayload) {
    console.log('Fetching projects for user:', user.userId, 'in organization:', user.membership.organizationId);
    return this.projectsService.getProjects(user);
  }

  @Get(':departmentId')
  @RequirePermissions(
    PermissionScope.ORGANIZATION_OR_DEPARTMENT,
    Permission.PROJECT_READ,
  )
  async getProjectsByDepartment(
    @CurrentUser() user: AuthSessionPayload,
    @Param('departmentId') departmentId: string
  ) {
    return this.projectsService.getProjectsByDepartment(user, departmentId);
  }

  @Patch(':projectId')
  @RequirePermissions(
    PermissionScope.ORGANIZATION_OR_DEPARTMENT,
    Permission.PROJECT_UPDATE,
  )
  async updateProject(
    @CurrentUser() user: AuthSessionPayload,
    @Param('projectId') projectId: string,
    @Body() dto: CreateProjectDto,
  ) {
    return this.projectsService.updateProject(user, projectId, dto);
  }
}
