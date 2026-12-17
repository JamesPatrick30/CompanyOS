import {
  Controller,
  UseGuards,
  Body,
  Patch,
  Post,
  Get,
  ConflictException,
} from '@nestjs/common';
import { PermissionScope } from '../common/decorators/permissions';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/createdepartment.dto';
import { CurrentUser } from '../common/decorators/user';
import type { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RenameDepartmentDto } from './dto/renamedepartment.dto';
import { DeactivateDepartmentDtoClass } from './dto/deactivateDepartment.dto';
import { PermissionsGuard } from '../auth/guards/permission.guard';
import { Permission } from '../permissions/permission.enum';
import { RequirePermissions } from '../common/decorators/permissions';
@Controller('department')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post('create')
  @RequirePermissions(
    PermissionScope.ORGANIZATION,
    Permission.DEPARTMENT_CREATE,
  )
  createDepartment(
    @Body() createDepartmentDto: CreateDepartmentDto,
    @CurrentUser() user: AuthSessionPayload,
  ) {
    return this.departmentService.createDepartment(
      createDepartmentDto.name,
      user.membership.organizationId,
      user.membership.id,
    );
  }

  @Get('owner')
  @RequirePermissions(PermissionScope.ORGANIZATION, Permission.DEPARTMENT_READ)
  getDepartment(@CurrentUser() user: AuthSessionPayload) {
    return this.departmentService.getDepartmentByOwner(
      user.membership.id,
      user.membership.organizationId,
    );
  }
  // Change Name of Department
  @Patch('change-name')
  @RequirePermissions(
    PermissionScope.ORGANIZATION,
    Permission.DEPARTMENT_UPDATE,
  )
  async changeDepartmentName(
    @Body() body: RenameDepartmentDto,
    @CurrentUser() user: AuthSessionPayload,
  ) {
    const { departmentId, newName } = body;
    console.log('Received request to change department name:', {
      departmentId,
      newName,
      ownerId: user.membership.id,
      organizationId: user.membership.organizationId,
    });
    return this.departmentService.changeDepartmentName(
      departmentId,
      newName,
      user.membership.id,
      user.membership.organizationId,
    );
  }

  @Patch('activate')
  @RequirePermissions(
    PermissionScope.ORGANIZATION,
    Permission.DEPARTMENT_UPDATE,
  )
  async activateDepartment(
    @Body() body: DeactivateDepartmentDtoClass,
    @CurrentUser() user: AuthSessionPayload,
  ) {
    const { organizationId, departmentId } = body;
    return this.departmentService.activateDepartment(
      organizationId,
      departmentId,
      user.membership.id,
    );
  }

  @Patch('deactivate')
  @RequirePermissions(
    PermissionScope.ORGANIZATION,
    Permission.DEPARTMENT_UPDATE,
    Permission.DEPARTMENT_DELETE,
  )
  async deactivateDepartment(
    @Body() body: DeactivateDepartmentDtoClass,
    @CurrentUser() user: AuthSessionPayload,
  ) {
    const { organizationId, departmentId } = body;
    return this.departmentService.deactivateDepartment(
      organizationId,
      departmentId,
      user.membership.id,
    );
  }
}
