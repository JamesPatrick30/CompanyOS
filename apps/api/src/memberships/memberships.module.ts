import { Module } from '@nestjs/common';
import { MembershipsService } from './memberships.service';
import { MembershipsController } from './memberships.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiRedisModule } from '../redis/redis.module';
import { CommonModule } from '../common/common.module';
// import { AuthModule } from '../auth/auth.module';
@Module({
  imports: [PrismaModule, ApiRedisModule, CommonModule],
  providers: [MembershipsService],
  controllers: [MembershipsController],
  exports: [MembershipsService],
})
export class MembershipsModule {}
