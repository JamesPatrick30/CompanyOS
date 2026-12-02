import {
  Processor,
  WorkerHost,
  OnWorkerEvent,
} from '@nestjs/bullmq';

import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';

import { EmailService } from './email.service';

import type { EmailJobData } from '@repo/types';
@Processor('email', {
  concurrency: 5,
})
export class EmailProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailProcessor.name);

  constructor(
    private readonly emailService: EmailService,
  ) {
    super();
  }

  async process(job: Job<EmailJobData>): Promise<void> {
    switch (job.name) {
      case 'send-invitation':
        await this.handleInvitation(job);
        break;

      default:
        throw new Error(`Unknown job type: ${job.name}`);
    }
  }

  private async handleInvitation(
    job: Job<EmailJobData>,
  ): Promise<void> {
    const { invitationId } = job.data;

    this.logger.log(
      `Processing invitation: ${invitationId}`,
    );

    await this.emailService.sendInvitation(job.data);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job | undefined, error: Error) {
    this.logger.error(
      `Job ${job?.id} failed: ${error.message}`,
    );
  }
}