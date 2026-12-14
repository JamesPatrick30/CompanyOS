/**
 * Shared email design system: Gmail Light Theme / Material Design 3.
 * Table-based layout + inline CSS for Gmail, Outlook (Word engine) and Apple Mail.
 *
 * Convention: every helper takes RAW strings and escapes them internally.
 * Only the `content` argument of renderEmailLayout() is treated as ready HTML
 * (it should be built from the helpers below).
 */

export const COLORS = {
  background: '#F8FAFD',
  surface: '#FFFFFF',
  primary: '#0B57D0',
  secondary: '#D3E3FD',
  textPrimary: '#202124',
  textSecondary: '#5F6368',
  border: '#E1E5EA',
  // Status tones (Material 3 containers) used only by alerts
  successBg: '#C4EED0',
  successText: '#146C2E',
  warningBg: '#FEEFC3',
  warningText: '#5F4200',
  criticalBg: '#F9DEDC',
  criticalText: '#B3261C',
} as const;

export const FONT = 'Roboto, Arial, Helvetica, sans-serif';
export const BRAND_NAME = 'CompanyOS';

export type EmailTone = 'info' | 'success' | 'warning' | 'critical';

export interface EmailUrlContext {
  /** Value of CLIENT_URL */
  clientUrl: string;
  /** NODE_ENV === 'production' */
  isProd: boolean;
}

/* ------------------------------------------------------------------ */
/* Security helpers (behavior preserved from the original template)    */
/* ------------------------------------------------------------------ */

export function escapeHtml(value: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return String(value).replace(/[&<>"']/g, (char) => entities[char]);
}

/**
 * Only allow URLs on the configured client origin.
 * HTTPS only in production; HTTP allowed in development.
 * Returns the normalized (unescaped) href. Throws on invalid URLs.
 */
export function assertTrustedUrl(rawUrl: string, ctx: EmailUrlContext): string {
  const url = new URL(rawUrl);
  const allowedOrigin = new URL(ctx.clientUrl).origin; // normalizes trailing slash

  const protocolOk = ctx.isProd
    ? url.protocol === 'https:'
    : url.protocol === 'https:' || url.protocol === 'http:';

  if (!protocolOk || url.origin !== allowedOrigin) {
    throw new Error(
      `Invalid email URL: got origin "${url.origin}", expected "${allowedOrigin}"`,
    );
  }
  return url.href;
}

/* ------------------------------------------------------------------ */
/* Building blocks                                                     */
/* ------------------------------------------------------------------ */

function toneColors(tone: EmailTone): { bg: string; fg: string } {
  switch (tone) {
    case 'success':
      return { bg: COLORS.successBg, fg: COLORS.successText };
    case 'warning':
      return { bg: COLORS.warningBg, fg: COLORS.warningText };
    case 'critical':
      return { bg: COLORS.criticalBg, fg: COLORS.criticalText };
    default:
      return { bg: COLORS.secondary, fg: COLORS.primary };
  }
}

/** Small pill label above the heading (Gmail-style chip). */
export function eyebrow(text: string, tone: EmailTone = 'info'): string {
  const { bg, fg } = toneColors(tone);
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td bgcolor="${bg}" style="background-color:${bg};border-radius:8px;padding:4px 12px;font-family:${FONT};font-size:12px;line-height:16px;font-weight:bold;letter-spacing:0.8px;color:${fg};text-transform:uppercase;">
          ${escapeHtml(text)}
        </td>
      </tr>
    </table>`;
}

export function heading(text: string): string {
  return `
    <h1 class="h1" style="margin:16px 0 0;font-family:${FONT};font-size:26px;line-height:34px;font-weight:400;color:${COLORS.textPrimary};">
      ${escapeHtml(text)}
    </h1>`;
}

/** Paragraph. Pass plain text, or use `richParagraph` for pre-built inline HTML. */
export function paragraph(text: string): string {
  return richParagraph(escapeHtml(text));
}

/** Paragraph from trusted inline HTML (build it with `strong()` etc.). */
export function richParagraph(html: string): string {
  return `
    <p style="margin:16px 0 0;font-family:${FONT};font-size:15px;line-height:24px;color:${COLORS.textPrimary};">
      ${html}
    </p>`;
}

export function strong(text: string): string {
  return `<strong style="font-weight:bold;color:${COLORS.textPrimary};">${escapeHtml(text)}</strong>`;
}

export function smallNote(text: string): string {
  return `
    <p style="margin:16px 0 0;font-family:${FONT};font-size:13px;line-height:20px;color:${COLORS.textSecondary};">
      ${escapeHtml(text)}
    </p>`;
}

export function divider(spacing = 24): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td height="${spacing}" style="height:${spacing}px;font-size:0;line-height:0;">&nbsp;</td>
      </tr>
      <tr>
        <td height="1" style="height:1px;font-size:0;line-height:0;border-top:1px solid ${COLORS.border};">&nbsp;</td>
      </tr>
      <tr>
        <td height="${spacing}" style="height:${spacing}px;font-size:0;line-height:0;">&nbsp;</td>
      </tr>
    </table>`;
}

export function spacer(height = 24): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="${height}" style="height:${height}px;font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
}

/** Key/value details card (organization, role, expiry, device, etc.). */
export function infoCard(
  rows: Array<{ label: string; value: string }>,
): string {
  const body = rows
    .map(
      (row, i) => `
        <tr>
          <td style="padding:${i === 0 ? '0' : '16px'} 0 0;font-family:${FONT};">
            <div style="font-size:12px;line-height:16px;letter-spacing:0.5px;text-transform:uppercase;color:${COLORS.textSecondary};">
              ${escapeHtml(row.label)}
            </div>
            <div style="margin-top:4px;font-size:16px;line-height:24px;font-weight:bold;color:${COLORS.textPrimary};">
              ${escapeHtml(row.value)}
            </div>
          </td>
        </tr>`,
    )
    .join('');

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:24px;">
      <tr>
        <td bgcolor="${COLORS.background}" style="background-color:${COLORS.background};border:1px solid ${COLORS.border};border-radius:8px;padding:20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
            ${body}
          </table>
        </td>
      </tr>
    </table>`;
}

/** Bulletproof primary button (works in Outlook, Gmail, Apple Mail). */
export function button(label: string, href: string): string {
  const safeHref = escapeHtml(href);
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;">
      <tr>
        <td align="center" bgcolor="${COLORS.primary}" style="background-color:${COLORS.primary};border-radius:20px;">
          <a href="${safeHref}" target="_blank" style="display:inline-block;padding:12px 28px;font-family:${FONT};font-size:14px;line-height:20px;font-weight:bold;letter-spacing:0.25px;color:#FFFFFF;text-decoration:none;border-radius:20px;border:1px solid ${COLORS.primary};">
            ${escapeHtml(label)}
          </a>
        </td>
      </tr>
    </table>`;
}

/** "Button doesn't work?" fallback link block. */
export function linkFallback(href: string): string {
  const safeHref = escapeHtml(href);
  return `
    <p style="margin:24px 0 0;font-family:${FONT};font-size:13px;line-height:20px;color:${COLORS.textSecondary};">
      If the button doesn't work, copy and paste this link into your browser:
      <br />
      <a href="${safeHref}" target="_blank" style="color:${COLORS.primary};text-decoration:underline;word-break:break-all;">${safeHref}</a>
    </p>`;
}

/* ------------------------------------------------------------------ */
/* Page shell                                                          */
/* ------------------------------------------------------------------ */

export interface EmailLayoutOptions {
  /** <title> and accessibility label */
  title: string;
  /** Inbox preview text (hidden in the body) */
  preheader?: string;
  /** Pre-built HTML from the helpers above */
  content: string;
  /** Small gray line under the card, e.g. why the user got this email */
  footerNote?: string;
}

export function renderEmailLayout(options: EmailLayoutOptions): string {
  const { title, preheader, content, footerNote } = options;
  const year = new Date().getFullYear();

  const preheaderHtml = preheader
    ? `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="light" />
  <meta name="supported-color-schemes" content="light" />
  <title>${escapeHtml(title)}</title>
  <!--[if mso]>
  <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
  <![endif]-->
  <style type="text/css">
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    @media screen and (max-width: 600px) {
      .outer { padding: 16px 8px !important; }
      .px { padding-left: 20px !important; padding-right: 20px !important; }
      .h1 { font-size: 22px !important; line-height: 30px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;width:100%;background-color:${COLORS.background};">
  ${preheaderHtml}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.background}" style="background-color:${COLORS.background};">
    <tr>
      <td align="center" class="outer" style="padding:40px 16px;">
        <!--[if mso]><table role="presentation" width="560" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${COLORS.surface}" style="max-width:560px;width:100%;background-color:${COLORS.surface};border:1px solid ${COLORS.border};border-radius:12px;box-shadow:0 1px 2px rgba(60,64,67,0.15),0 1px 3px 1px rgba(60,64,67,0.08);">

          <!-- Header -->
          <tr>
            <td class="px" style="padding:24px 32px;border-bottom:1px solid ${COLORS.border};">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="32" height="32" align="center" valign="middle" bgcolor="${COLORS.primary}" style="width:32px;height:32px;background-color:${COLORS.primary};border-radius:8px;font-family:${FONT};font-size:18px;line-height:32px;font-weight:bold;color:#FFFFFF;">
                    ${escapeHtml(BRAND_NAME.charAt(0))}
                  </td>
                  <td style="padding-left:12px;font-family:${FONT};font-size:20px;line-height:32px;color:${COLORS.textPrimary};">
                    ${escapeHtml(BRAND_NAME)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td class="px" style="padding:32px;">
              ${content}
            </td>
          </tr>

        </table>
        <!--[if mso]></td></tr></table><![endif]-->

        <!-- Footer -->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;">
          <tr>
            <td align="center" style="padding:24px 16px 0;font-family:${FONT};font-size:12px;line-height:18px;color:${COLORS.textSecondary};">
              ${footerNote ? `${escapeHtml(footerNote)}<br />` : ''}
              &copy; ${year} ${escapeHtml(BRAND_NAME)}. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
