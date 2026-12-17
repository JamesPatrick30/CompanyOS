import { Module } from '@nestjs/common';
import { PermissionResolverService } from './permission-resolver.service';
import { PermissionsGuard } from '../auth/guards/permission.guard';
import { ApiRedisModule } from '../redis/redis.module';
import { CommonModule } from '../common/common.module';
import { PrismaModule } from '../prisma/prisma.module';
@Module({
  providers: [PermissionResolverService, PermissionsGuard],
  exports: [PermissionResolverService, PermissionsGuard],
  imports: [ApiRedisModule, CommonModule, PrismaModule],
})
export class PermissionsModule {}
