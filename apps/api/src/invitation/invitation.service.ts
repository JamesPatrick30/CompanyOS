import { Injectable } from '@nestjs/common';
import { EmailQueueService } from './queue/email-queue.service';
import { EmailJobData } from '@repo/types';
@Injectable()
export class InvitationService {
  constructor(
    private readonly emailQueueService: EmailQueueService,
  ) {}

  async sendInvitation(invitationId: string) {
    const emailData: EmailJobData = {
        invitationId,
        email: 'test@test.com', // Replace with actual email logic
        name: 'test', // Replace with actual name logic
    }
    const job = await this.emailQueueService.sendEmailInvitation(emailData);

    return {
      message: `Invitation job created with `,
    };
  }
}