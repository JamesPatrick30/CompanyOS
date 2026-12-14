import { Module } from '@nestjs/common';
import { DepartmentService } from './department.service';
import { DepartmentController } from './department.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { MembershipsModule } from '../memberships/memberships.module';
@Module({
  providers: [DepartmentService],
  controllers: [DepartmentController],
  imports: [PrismaModule, MembershipsModule],
})
export class DepartmentModule {}
