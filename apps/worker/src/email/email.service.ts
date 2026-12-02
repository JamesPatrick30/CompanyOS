import { Injectable } from '@nestjs/common';
import type { EmailJobData } from '@repo/types';
@Injectable()
export class EmailService {
    sendInvitation(job: EmailJobData): void {
        // Implement the logic to send an invitation email using your preferred email service provider
        console.log(`Sending invitation email for invitation ID: ${job.invitationId}`);
        console.log(`Email sent successfully for ${job.email}`);
    }
}
