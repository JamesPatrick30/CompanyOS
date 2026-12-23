import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { CommonModule } from '../common/common.module';
import { ApiRedisModule } from '../redis/redis.module';
import { OrganizationModule } from '../organization/organization.module';
import { MembershipsModule } from '../memberships/memberships.module';
@Module({
  providers: [UsersService],
  controllers: [UsersController],
  imports: [MembershipsModule, PrismaModule, ApiRedisModule, OrganizationModule, CommonModule],
  exports: [UsersService],
})
export class UsersModule {}
