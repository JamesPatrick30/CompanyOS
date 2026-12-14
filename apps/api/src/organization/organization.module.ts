import { Module } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { OrganizationController } from './organization.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { ApiRedisModule } from '../redis/redis.module';
@Module({
  providers: [OrganizationService],
  controllers: [OrganizationController],
  imports: [PrismaModule, AuthModule, ApiRedisModule],
  exports: [OrganizationService],
})
export class OrganizationModule {}
