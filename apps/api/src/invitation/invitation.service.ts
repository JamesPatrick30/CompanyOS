import { Injectable } from '@nestjs/common';
import { EmailQueueService } from './queue/email/email-queue.service';
import { EmailJobData } from '@repo/types';

interface InvitationEmailData {
  name: string;
  email: string;
  organizationName: string;
  invitedBy: string;
  role: string;
  invitationUrl: string;
  expiresAt: Date;
}

@Injectable()
export class InvitationService {
  constructor(
    private readonly emailQueueService: EmailQueueService,
  ) {}

  async sendInvitation(invitationId: string) {
    const organizationName = 'Example Org'; // Replace with actual organization name logic
    const emailData: EmailJobData = {
        invitationId,
        to: 'test@test.com', // Replace with actual email logic
        subject: `You\'re invited to join ${{organizationName}} on CompanyOS`, // Replace with actual subject logic
        html: this.htmlBuilder({ 
          name: 'John Doe',
          email: 'john.doe@example.com',
          organizationName: organizationName,
          invitedBy: 'Jane Smith',
          role: 'Member',
          invitationUrl: 'https://example.com/invite',
          expiresAt: new Date(),
        }), // Replace with actual HTML logic
    }
    const job = await this.emailQueueService.sendEmailInvitation(emailData);

    return {
      message: `Invitation job created with `,
    };
  }
    
  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (char) => {
      const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });
  }

  htmlBuilder(data: InvitationEmailData): string {
    const name = this.escapeHtml(data.name);
    const organization = this.escapeHtml(data.organizationName);
    const invitedBy = this.escapeHtml(data.invitedBy);
    const role = this.escapeHtml(data.role);

    const expiresAt = data.expiresAt.toLocaleDateString(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      },
    );

    // Only allow trusted HTTPS invitation URLs.
    const url = new URL(data.invitationUrl);

    if (
      url.protocol !== "https:" ||
      url.origin !== process.env.FRONTEND_URL
    ) {
      throw new Error("Invalid invitation URL");
    }

    const invitationUrl = this.escapeHtml(url.href);

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>You're invited to CompanyOS</title>
      </head>
      <body style="
        margin: 0;
        padding: 40px 16px;
        background-color: #f5f6f8;
        font-family: Arial, Helvetica, sans-serif;
        color: #171717;
      ">
        <div style="
          max-width: 520px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          border: 1px solid #e5e7eb;
        ">

          <div style="padding: 32px 32px 20px;">
            <h2 style="margin: 0; font-size: 22px;">
              CompanyOS
            </h2>

            <div style="
              margin-top: 32px;
              font-size: 12px;
              color: #2563eb;
              font-weight: bold;
              letter-spacing: 1px;
            ">
              ORGANIZATION INVITATION
            </div>

            <h1 style="
              margin: 12px 0;
              font-size: 28px;
              line-height: 1.3;
            ">
              You're invited, ${name}.
            </h1>

            <p style="
              color: #525252;
              font-size: 15px;
              line-height: 1.7;
            ">
              <strong>${invitedBy}</strong> has invited you
              to join <strong>${organization}</strong>
              on CompanyOS.
            </p>

            <div style="
              background: #f8fafc;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              padding: 20px;
              margin: 24px 0;
            ">
              <p style="margin: 0 0 6px; color: #737373; font-size: 12px;">
                ORGANIZATION
              </p>

              <h3 style="margin: 0 0 20px; font-size: 18px;">
                ${organization}
              </h3>

              <p style="margin: 0 0 6px; color: #737373; font-size: 12px;">
                YOUR ROLE
              </p>

              <strong>${role}</strong>

              <p style="
                margin: 20px 0 0;
                color: #737373;
                font-size: 12px;
              ">
                Invitation expires on ${expiresAt}
              </p>
            </div>

            <a href="${invitationUrl}" style="
              display: block;
              background: #2563eb;
              color: #ffffff;
              text-decoration: none;
              text-align: center;
              padding: 15px;
              border-radius: 8px;
              font-size: 15px;
              font-weight: bold;
            ">
              Accept Invitation
            </a>

            <p style="
              margin-top: 24px;
              color: #737373;
              font-size: 13px;
              line-height: 1.6;
            ">
              If the button doesn't work, copy and paste this link
              into your browser:
              <br />
              <a href="${invitationUrl}" style="color: #2563eb;">
                ${invitationUrl}
              </a>
            </p>

            <p style="
              margin-top: 24px;
              color: #737373;
              font-size: 13px;
              line-height: 1.6;
            ">
              If you weren't expecting this invitation,
              you can safely ignore this email.
            </p>
          </div>

          <div style="
            padding: 20px 32px;
            background: #f9fafb;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #a3a3a3;
            font-size: 12px;
          ">
            © ${new Date().getFullYear()} CompanyOS. All rights reserved.
          </div>

        </div>
      </body>
      </html>
    `;
  }

}



