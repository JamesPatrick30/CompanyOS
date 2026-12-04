import { Injectable, Logger } from '@nestjs/common';
import type { EmailJobData } from '@repo/types';
import { ConfigService } from "@nestjs/config";
import { Resend } from "resend";
@Injectable()
export class EmailService {
    private readonly logger = new Logger(EmailService.name);
    private readonly resend: Resend;

    constructor(private readonly configService: ConfigService) {
        this.resend = new Resend(this.configService.get('RESEND_API_KEY'));
    }

    async sendInvitation(job: EmailJobData): Promise<any> {
        // Implement the logic to send an invitation email using your preferred email service provider
        const { data, error } = await this.resend.emails.send({
            from: this.configService.getOrThrow<string>("EMAIL_FROM"),
            to: job.to,
            subject: job.subject,
            html: job.html,
        });

        if (error) {
            this.logger.error(
                `Email delivery failed: ${error.message}`,
            );

            throw new Error(error.message);
        }

        return data;
    }
}
