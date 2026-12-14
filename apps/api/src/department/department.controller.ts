import {
  Controller,
  UseGuards,
  Body,
  Patch,
  Post,
  Get,
  ConflictException,
} from '@nestjs/common';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/createdepartment.dto';
import { CurrentUser } from '../common/decorators/user';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RenameDepartmentDto } from './dto/renamedepartment.dto';
import { DeactivateDepartmentDtoClass } from './dto/deactivateDepartment.dto';
@Controller('department')
@UseGuards(JwtAuthGuard)
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Post('create')
  createDepartment(
    @Body() createDepartmentDto: CreateDepartmentDto,
    @CurrentUser() owner: AccessTokenPayload,
  ) {
    if (owner.role !== 'OWNER') {
      throw new ConflictException('Only owners can create departments');
    }
    return this.departmentService.createDepartment(
      createDepartmentDto.name,
      owner.organizationId,
      owner.sub,
    );
  }

  @Get('owner')
  getDepartment(@CurrentUser() owner: AccessTokenPayload) {
    return this.departmentService.getDepartmentByOwner(
      owner.sub,
      owner.organizationId,
    );
  }
  // Change Name of Department
  @Patch('change-name')
  async changeDepartmentName(
    @Body() body: RenameDepartmentDto,
    @CurrentUser() owner: AccessTokenPayload,
  ) {
    const { departmentId, newName } = body;
    console.log('Received request to change department name:', {
      departmentId,
      newName,
      ownerId: owner.sub,
      organizationId: owner.organizationId,
    });
    return this.departmentService.changeDepartmentName(
      departmentId,
      newName,
      owner.sub,
      owner.organizationId,
    );
  }

  @Patch('deactivate')
  async deactivateDepartment(
    @Body() body: DeactivateDepartmentDtoClass,
    @CurrentUser() owner: AccessTokenPayload,
  ) {
    const { organizationId, departmentId } = body;
    return this.departmentService.deactivateDepartment(
      organizationId,
      departmentId,
      owner.sub,
    );
  }
}
