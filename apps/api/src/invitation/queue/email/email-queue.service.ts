import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { InvitationEmailData } from '@repo/types';
@Injectable()
export class EmailQueueService {
  constructor(
    @InjectQueue('email')
    private readonly emailQueue: Queue,
  ) {}

    async sendEmailInvitation(emailData: InvitationEmailData) {
    const job = await this.emailQueue.add(
      'send-invitation',
      emailData,
        {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: {
          age: 3600,
          count: 1000,
        },
        removeOnFail: {
          age: 604800,
        },
      },
    );
    return {
      message: `Email job created with ID: ${job.id}`,
    };
  }
}