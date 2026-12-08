import { Controller, UseGuards, Body, Patch, Post } from '@nestjs/common';
import { DepartmentService } from './department.service';
import { CreateDepartmentDto } from './dto/createdepartment.dto';
import { CurrentUser } from '../common/decorators/user';
import type { AccessTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
@Controller('department')
@UseGuards(JwtAuthGuard)
export class DepartmentController {
    constructor(private readonly departmentService: DepartmentService) {}

    @Post('create')
    createDepartment(@Body() createDepartmentDto: CreateDepartmentDto, @CurrentUser() owner: AccessTokenPayload) {
        return this.departmentService.createDepartment(createDepartmentDto.name, createDepartmentDto.organizationId, owner.sub);
    }
 
    // Change Name of Department
    @Patch('change-name')
    async changeDepartmentName(@Body() body: { departmentId: string; newName: string }, @CurrentUser() owner: AccessTokenPayload) {
        const { departmentId, newName } = body;
        return this.departmentService.changeDepartmentName(departmentId, newName, owner.sub, owner.organizationId);
    }

    @Patch('deactivate')
    async deactivateDepartment(@Body() body: { organizationId: string; departmentId: string }, @CurrentUser() owner: AccessTokenPayload) {
        const { organizationId, departmentId } = body;
        return this.departmentService.deactivateDepartment(organizationId, departmentId, owner.sub);
    }
}
