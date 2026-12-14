import {
  assertTrustedUrl,
  BRAND_NAME,
  button,
  divider,
  EmailTone,
  EmailUrlContext,
  eyebrow,
  heading,
  infoCard,
  linkFallback,
  paragraph,
  renderEmailLayout,
  richParagraph,
  smallNote,
  strong,
  escapeHtml,
} from './email-layout';

import type { InvitationEmailData, VerificationEmailData } from '@repo/types';
/* ------------------------------------------------------------------ */
/* 1. Invitation                                                       */
/* ------------------------------------------------------------------ */

// Matches your existing InvitationEmailData; import yours instead if it lives elsewhere.
// export interface InvitationEmailData {
//   nameOfInvitedUser: string;
//   organizationName: string;
//   invitedBy: string;
//   role: string;
//   expiresAt: Date;
//   invitationUrl: string;
// }

export function formatDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date value: ${value}`);
  }

  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function renderInvitationEmail(
  data: InvitationEmailData,
  ctx: EmailUrlContext,
): string {
  const url = assertTrustedUrl(data.invitationUrl, ctx);

  const content = [
    eyebrow('Organization invitation'),
    heading(`You're invited, ${data.nameOfInvitedUser}.`),
    richParagraph(
      `${strong(data.invitedBy)} has invited you to join ${strong(data.organizationName)} on ${escapeHtml(BRAND_NAME)}.`,
    ),
    infoCard([
      { label: 'Organization', value: data.organizationName },
      { label: 'Your role', value: data.role },
      { label: 'Invitation expires', value: formatDate(data.expiresAt) },
    ]),
    button('Accept invitation', url),
    linkFallback(url),
    divider(),
    smallNote(
      "If you weren't expecting this invitation, you can safely ignore this email.",
    ),
  ].join('');

  return renderEmailLayout({
    title: `You're invited to ${BRAND_NAME}`,
    preheader: `${data.invitedBy} invited you to join ${data.organizationName}.`,
    content,
  });
}

/* ------------------------------------------------------------------ */
/* 2. Account verification                                             */
/* ------------------------------------------------------------------ */

// export interface VerificationEmailData {
//   name: string;
//   verificationUrl: string;
//   /** Optional, shown as "This link expires in N minutes/hours" */
//   expiresInMinutes?: number;
// }

function formatDuration(minutes: number): string {
  if (minutes % 1440 === 0) {
    const d = minutes / 1440;
    return `${d} day${d === 1 ? '' : 's'}`;
  }
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return `${h} hour${h === 1 ? '' : 's'}`;
  }
  return `${minutes} minute${minutes === 1 ? '' : 's'}`;
}

export function renderVerificationEmail(
  data: VerificationEmailData,
  ctx: EmailUrlContext,
): string {
  const url = assertTrustedUrl(data.verificationUrl, ctx);

  const parts = [
    eyebrow('Account verification'),
    heading('Verify your email address'),
    paragraph(
      `Hi ${data.name}, thanks for signing up for ${BRAND_NAME}. Please confirm your email address to finish setting up your account.`,
    ),
    button('Verify email address', url),
  ];
  if (data.expiresInMinutes) {
    parts.push(
      smallNote(
        `This link expires in ${formatDuration(data.expiresInMinutes)}.`,
      ),
    );
  }
  parts.push(
    linkFallback(url),
    divider(),
    smallNote(
      "If you didn't create an account, you can safely ignore this email.",
    ),
  );

  return renderEmailLayout({
    title: `Verify your ${BRAND_NAME} email`,
    preheader: 'Confirm your email address to activate your account.',
    content: parts.join(''),
  });
}

/* ------------------------------------------------------------------ */
/* 3. Password reset                                                   */
/* ------------------------------------------------------------------ */

export interface PasswordResetEmailData {
  name: string;
  resetUrl: string;
  expiresInMinutes: number;
  /** Optional request context, e.g. "Chrome on Windows · Manila, PH" */
  requestedFrom?: string;
}

export function renderPasswordResetEmail(
  data: PasswordResetEmailData,
  ctx: EmailUrlContext,
): string {
  const url = assertTrustedUrl(data.resetUrl, ctx);

  const parts = [
    eyebrow('Password reset'),
    heading('Reset your password'),
    paragraph(
      `Hi ${data.name}, we received a request to reset the password for your ${BRAND_NAME} account. Use the button below to choose a new one.`,
    ),
  ];
  if (data.requestedFrom) {
    parts.push(
      infoCard([
        { label: 'Requested from', value: data.requestedFrom },
        {
          label: 'Link expires in',
          value: formatDuration(data.expiresInMinutes),
        },
      ]),
    );
  } else {
    parts.push(
      smallNote(
        `This link expires in ${formatDuration(data.expiresInMinutes)}.`,
      ),
    );
  }
  parts.push(
    button('Reset password', url),
    linkFallback(url),
    divider(),
    smallNote(
      "If you didn't request a password reset, you can ignore this email. Your password won't change unless you use the link above.",
    ),
  );

  return renderEmailLayout({
    title: `Reset your ${BRAND_NAME} password`,
    preheader: 'Use this link to choose a new password.',
    content: parts.join(''),
  });
}

/* ------------------------------------------------------------------ */
/* 4. Welcome                                                          */
/* ------------------------------------------------------------------ */

export interface WelcomeEmailData {
  name: string;
  /** Link to the app / dashboard */
  dashboardUrl: string;
  organizationName?: string;
}

export function renderWelcomeEmail(
  data: WelcomeEmailData,
  ctx: EmailUrlContext,
): string {
  const url = assertTrustedUrl(data.dashboardUrl, ctx);

  const intro = data.organizationName
    ? `Your account is ready, and you now have access to ${strong(data.organizationName)}.`
    : `Your account is ready and you're all set to get started.`;

  const content = [
    eyebrow('Welcome'),
    heading(`Welcome to ${BRAND_NAME}, ${data.name}.`),
    richParagraph(intro),
    paragraph(
      'Sign in anytime to manage your workspace, collaborate with your team, and pick up where you left off.',
    ),
    button('Open dashboard', url),
    divider(),
    smallNote(
      'Need help? Reply to this email or contact your organization administrator.',
    ),
  ].join('');

  return renderEmailLayout({
    title: `Welcome to ${BRAND_NAME}`,
    preheader: 'Your account is ready.',
    content,
  });
}

/* ------------------------------------------------------------------ */
/* 5. Notifications & system alerts                                    */
/* ------------------------------------------------------------------ */

export interface NotificationEmailData {
  name?: string;
  /** Short label for the chip, e.g. "Security alert", "System notice" */
  label: string;
  title: string;
  message: string;
  severity?: EmailTone; // info | success | warning | critical
  details?: Array<{ label: string; value: string }>;
  action?: { label: string; url: string };
  /** Extra line under the card, e.g. "You're receiving this because you're an organization admin." */
  footerNote?: string;
}

export function renderNotificationEmail(
  data: NotificationEmailData,
  ctx: EmailUrlContext,
): string {
  const tone = data.severity ?? 'info';
  const actionUrl = data.action ? assertTrustedUrl(data.action.url, ctx) : null;

  const parts = [
    eyebrow(data.label, tone),
    heading(data.title),
    paragraph(data.name ? `Hi ${data.name}, ${data.message}` : data.message),
  ];
  if (data.details?.length) parts.push(infoCard(data.details));
  if (data.action && actionUrl) {
    parts.push(button(data.action.label, actionUrl), linkFallback(actionUrl));
  }

  return renderEmailLayout({
    title: data.title,
    preheader: data.message.slice(0, 120),
    content: parts.join(''),
    footerNote: data.footerNote,
  });
}
