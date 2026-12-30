import { Module } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { TasksController } from './tasks.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiRedisModule } from '../redis/redis.module';
import { PermissionsModule } from '../permissions/permissions.module';
@Module({
  imports: [PrismaModule, ApiRedisModule, PermissionsModule],
  providers: [TasksService],
  controllers: [TasksController]
})
export class TasksModule {}
