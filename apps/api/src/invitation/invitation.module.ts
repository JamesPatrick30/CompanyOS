import { Module } from '@nestjs/common';
import { InvitationService } from './invitation.service';
import { InvitationController } from './invitation.controller';
import { BullModule } from '@nestjs/bullmq';
import { EmailQueueService } from './queue/email/email-queue.service';
@Module({
  imports: [BullModule.registerQueue({
      name: 'email',
    }),],
  providers: [InvitationService, EmailQueueService],
  controllers: [InvitationController]
})
export class InvitationModule {}
