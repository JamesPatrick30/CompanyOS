import { Injectable, Logger } from '@nestjs/common';
import type { EmailJobData } from '@repo/types';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { renderInvitationEmail } from './email-template';
import type { InvitationEmailData } from '@repo/types';
@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly resend: Resend;

  private readonly ClientUrl: string = null as unknown as string;
  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(this.configService.get('RESEND_API_KEY'));
    this.ClientUrl = this.configService.getOrThrow<string>('CLIENT_URL');
  }


  async sendInvitation(job: InvitationEmailData): Promise<any> {
    const html = renderInvitationEmail(job, {
      clientUrl: this.ClientUrl,
      isProd: this.configService.get('NODE_ENV') === 'production',
    });

    const { data, error } = await this.resend.emails.send({
      from: 'CompanyOS <noreply@jamespatrick.online>',
      to: job.EmailData.to,
      subject: job.EmailData.subject,
      html,
    });


    if (error) {
      this.logger.error(`Email delivery failed: ${error.message}`);
      throw new Error(error.message);
    }

    return data;
  }

}
