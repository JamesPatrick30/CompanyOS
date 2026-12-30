import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { OrganizationModule } from './organization/organization.module';
import { RedisModule } from '@repo/redis';
import { ApiRedisModule } from './redis/redis.module';
import { BullModule } from '@nestjs/bullmq';
import { InvitationModule } from './invitation/invitation.module';
import { DepartmentModule } from './department/department.module';
import { MembershipsModule } from './memberships/memberships.module';
import { CommonModule } from './common/common.module';
import { ProjectsModule } from './projects/projects.module';
import { PermissionsModule } from './permissions/permissions.module';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          host: config.getOrThrow<string>('REDIS_HOST'),
          port: config.get<number>('REDIS_PORT', 6379),
          password: config.get<string>('REDIS_PASSWORD'),
          maxRetriesPerRequest: null,
        },
      }),
    }),
    PrismaModule,
    UsersModule,
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    OrganizationModule,
    RedisModule,
    ApiRedisModule,
    InvitationModule,
    DepartmentModule,
    MembershipsModule,
    CommonModule,
    ProjectsModule,
    PermissionsModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
