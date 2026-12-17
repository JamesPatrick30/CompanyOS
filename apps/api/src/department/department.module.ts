import { Module } from '@nestjs/common';
import { DepartmentService } from './department.service';
import { DepartmentController } from './department.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { MembershipsModule } from '../memberships/memberships.module';
import { ApiRedisModule } from '../redis/redis.module';
import { CommonModule } from '../common/common.module';
import { PermissionsModule } from '../permissions/permissions.module';

@Module({
  providers: [DepartmentService],
  controllers: [DepartmentController],
  imports: [
    PrismaModule,
    PermissionsModule,
    MembershipsModule,
    ApiRedisModule,
    CommonModule,
  ],
  exports: [DepartmentService],
})
export class DepartmentModule {}
