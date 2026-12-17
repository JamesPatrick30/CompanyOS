import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiRedisModule } from '../redis/redis.module';
import { PermissionsModule } from '../permissions/permissions.module';
@Module({
  imports: [PrismaModule, ApiRedisModule, PermissionsModule],
  providers: [ProjectsService],
  controllers: [ProjectsController],
})
export class ProjectsModule {}
