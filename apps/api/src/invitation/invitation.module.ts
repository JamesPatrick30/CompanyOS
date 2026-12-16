import { Module } from '@nestjs/common';
import { InvitationService } from './invitation.service';
import { InvitationController } from './invitation.controller';
import { BullModule } from '@nestjs/bullmq';
import { EmailQueueService } from './queue/email/email-queue.service';

import { MembershipsModule } from '../memberships/memberships.module';
import { PrismaModule } from '../prisma/prisma.module';
import { UsersModule } from '../users/users.module';
import { ConfigModule } from '@nestjs/config';
import { OrganizationModule } from '../organization/organization.module';

import { CommonModule } from '../common/common.module';
import { ApiRedisModule } from '../redis/redis.module';
import { AuthModule } from '../auth/auth.module';
@Module({
  imports: [
    BullModule.registerQueue({
      name: 'email',
    }),
    PrismaModule,
    MembershipsModule,
    UsersModule,
    OrganizationModule,
    ConfigModule,
    CommonModule,
    ApiRedisModule,
    AuthModule,
  ],
  providers: [InvitationService, EmailQueueService],
  controllers: [InvitationController],
})
export class InvitationModule {}
