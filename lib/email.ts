import nodemailer from 'nodemailer';

// ============================================
// Multi-Account SMTP — 3 Namecheap Email Accounts
//
// .env requires:
//   SMTP_HOST=mail.privateemail.com
//   SMTP_PORT=587
//
//   SMTP_NOREPLY_USER=no-reply@thehappysalad.com
//   SMTP_NOREPLY_PASS=password-here
//
//   SMTP_INFO_USER=info@thehappysalad.com
//   SMTP_INFO_PASS=password-here
//
//   SMTP_CATERING_USER=catering@thehappysalad.com
//   SMTP_CATERING_PASS=password-here
//
//   EMAIL_BCC=anthony@thehappysalad.com
//
// Routing:
//   Contact  → TO info@, BCC anthony@
//   Catering → TO catering@, BCC anthony@
//   Auto-reply → FROM no-reply@ → TO customer
//
// DB settings used:
//   auto_reply_enabled  (toggle without redeploying)
//   business_name       (for email templates)
// ============================================

type AccountType = 'noreply' | 'info' | 'catering';

const ENV_MAP: Record<AccountType, { user: string; pass: string }> = {
  noreply:  { user: 'SMTP_NOREPLY_USER',  pass: 'SMTP_NOREPLY_PASS' },
  info:     { user: 'SMTP_INFO_USER',     pass: 'SMTP_INFO_PASS' },
  catering: { user: 'SMTP_CATERING_USER', pass: 'SMTP_CATERING_PASS' },
};

function getTransporter(account: AccountType) {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT || '587');
  const envKeys = ENV_MAP[account];
  const user = process.env[envKeys.user];
  const pass = process.env[envKeys.pass];

  if (!host || !user || !pass) {
    console.warn(`[Email] SMTP not configured for "${account}" — skipping`);
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

function getAccountEmail(account: AccountType): string {
  const envKeys = ENV_MAP[account];
  return process.env[envKeys.user] || '';
}

function getBccRecipient(): string {
  return process.env.EMAIL_BCC || '';
}

// ============================================
// DB helpers
// ============================================

async function isAutoReplyEnabled(): Promise<boolean> {
  try {
    const { default: prisma } = await import('@/lib/db');
    const setting = await prisma.setting.findUnique({
      where: { key: 'auto_reply_enabled' },
    });
    return setting ? setting.value !== 'false' : true;
  } catch {
    return true;
  }
}

async function getBusinessName(): Promise<string> {
  try {
    const { default: prisma } = await import('@/lib/db');
    const setting = await prisma.setting.findUnique({
      where: { key: 'business_name' },
    });
    return setting?.value || 'The Happy Salad';
  } catch {
    return 'The Happy Salad';
  }
}

// ============================================
// Branded HTML wrapper
// ============================================

function wrapInTemplate(businessName: string, content: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
  const logoUrl = `${siteUrl}/images/brand/trademark-dark-transparent.png`;

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:20px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;max-width:600px;width:100%;">
          <tr>
            <td style="background:#ffffff;padding:28px 32px 16px;text-align:center;border-bottom:1px solid #eee;">
              <a href="${siteUrl}" style="text-decoration:none;">
                <img src="${logoUrl}" alt="${businessName}" width="180" style="display:block;margin:0 auto 12px;max-width:180px;height:auto;" />
              </a>
              <p style="margin:0;color:#013036;font-size:13px;letter-spacing:1.5px;font-weight:500;">
                Crave it &#183; Love it &#183; Guilt-free
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              ${content}
            </td>
          </tr>
          <tr>
            <td style="background:#013036;padding:20px 32px;text-align:center;">
              <p style="margin:0;color:#CCE3C3;font-size:12px;">
                ${businessName} &#183; R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ============================================
// Core send function
// ============================================

async function sendEmail(
  account: AccountType,
  options: {
    to: string;
    subject: string;
    html: string;
    replyTo?: string;
    bcc?: string;
  }
): Promise<boolean> {
  const transporter = getTransporter(account);
  if (!transporter) return false;

  const from = getAccountEmail(account);
  if (!from) return false;

  try {
    const mailOptions: Record<string, unknown> = {
      from: `"The Happy Salad" <${from}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    };
    if (options.replyTo) mailOptions.replyTo = options.replyTo;
    if (options.bcc && options.bcc !== options.to) mailOptions.bcc = options.bcc;

    await transporter.sendMail(mailOptions);
    console.log(`[Email] Sent via ${account} to ${options.to}${options.bcc && options.bcc !== options.to ? ` (bcc: ${options.bcc})` : ''}: ${options.subject}`);
    return true;
  } catch (error) {
    console.error(`[Email] Send failed (${account}):`, error);
    return false;
  }
}

// ============================================
// PUBLIC: Contact form submission
// Notification → FROM no-reply@ → TO info@ (BCC anthony@)
// Auto-reply  → FROM no-reply@ → TO customer
// ============================================

export async function sendContactEmails(data: {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
}) {
  const notifyTo = getAccountEmail('info');
  if (!notifyTo) return;
  const bcc = getBccRecipient();
  const businessName = await getBusinessName();

  // 1. Notification to info@ (sent from no-reply@, bcc anthony@)
  await sendEmail('noreply', {
    to: notifyTo,
    subject: `New Contact: ${data.subject || data.name}`,
    replyTo: data.email,
    bcc,
    html: wrapInTemplate(businessName, `
      <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">📬 New Contact Message</h2>
      <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eee;border-radius:8px;border-collapse:collapse;">
        <tr style="background:#f9f9f9;">
          <td style="font-weight:bold;color:#013036;width:120px;border-bottom:1px solid #eee;">Name</td>
          <td style="border-bottom:1px solid #eee;">${data.name}</td>
        </tr>
        <tr>
          <td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Email</td>
          <td style="border-bottom:1px solid #eee;"><a href="mailto:${data.email}" style="color:#F9AF17;">${data.email}</a></td>
        </tr>
        ${data.phone ? `<tr style="background:#f9f9f9;"><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Phone</td><td style="border-bottom:1px solid #eee;">${data.phone}</td></tr>` : ''}
        ${data.subject ? `<tr><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Subject</td><td style="border-bottom:1px solid #eee;">${data.subject}</td></tr>` : ''}
        <tr style="background:#f9f9f9;">
          <td style="font-weight:bold;color:#013036;vertical-align:top;">Message</td>
          <td style="white-space:pre-wrap;">${data.message}</td>
        </tr>
      </table>
      <p style="margin:20px 0 0;color:#666;font-size:13px;">
        💡 Reply directly to this email to respond to the customer.
      </p>
    `),
  });

  // 2. Auto-reply to customer (from no-reply@)
  if (await isAutoReplyEnabled()) {
    await sendEmail('noreply', {
      to: data.email,
      subject: `We received your message — ${businessName}`,
      html: wrapInTemplate(businessName, `
        <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">Thank you, ${data.name}! 🌿</h2>
        <p style="color:#333;line-height:1.6;margin:0 0 16px;">
          We've received your message and will get back to you within <strong>24–48 hours</strong>.
        </p>
        <p style="color:#333;line-height:1.6;margin:0 0 16px;">
          In the meantime, feel free to check out our menu or order online!
        </p>
        <div style="text-align:center;margin:24px 0;">
          <a href="https://thehappysalad.com" style="display:inline-block;background:#F9AF17;color:#013036;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:bold;">
            Visit Our Website
          </a>
        </div>
        <p style="color:#999;font-size:13px;margin:0;">
          This is an automated message. Please do not reply to this email.
        </p>
      `),
    });
  }
}

// ============================================
// PUBLIC: Catering inquiry submission
// Notification → FROM no-reply@ → TO catering@ (BCC anthony@)
// Auto-reply  → FROM no-reply@ → TO customer
// ============================================

export async function sendCateringEmails(data: {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  eventType?: string;
  eventDate?: string;
  guestCount?: string;
  message?: string;
}) {
  const notifyTo = getAccountEmail('catering');
  if (!notifyTo) return;
  const bcc = getBccRecipient();
  const businessName = await getBusinessName();

  // 1. Notification to catering@ (sent from no-reply@, bcc anthony@)
  await sendEmail('noreply', {
    to: notifyTo,
    subject: `New Catering Inquiry: ${data.name}${data.company ? ` (${data.company})` : ''}`,
    replyTo: data.email,
    bcc,
    html: wrapInTemplate(businessName, `
      <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">🎉 New Catering Inquiry</h2>
      <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eee;border-radius:8px;border-collapse:collapse;">
        <tr style="background:#f9f9f9;">
          <td style="font-weight:bold;color:#013036;width:120px;border-bottom:1px solid #eee;">Name</td>
          <td style="border-bottom:1px solid #eee;">${data.name}</td>
        </tr>
        <tr>
          <td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Email</td>
          <td style="border-bottom:1px solid #eee;"><a href="mailto:${data.email}" style="color:#F9AF17;">${data.email}</a></td>
        </tr>
        ${data.phone ? `<tr style="background:#f9f9f9;"><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Phone</td><td style="border-bottom:1px solid #eee;">${data.phone}</td></tr>` : ''}
        ${data.company ? `<tr><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Company</td><td style="border-bottom:1px solid #eee;">${data.company}</td></tr>` : ''}
        ${data.eventType ? `<tr style="background:#f9f9f9;"><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Event Type</td><td style="border-bottom:1px solid #eee;">${data.eventType}</td></tr>` : ''}
        ${data.eventDate ? `<tr><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Event Date</td><td style="border-bottom:1px solid #eee;">${data.eventDate}</td></tr>` : ''}
        ${data.guestCount ? `<tr style="background:#f9f9f9;"><td style="font-weight:bold;color:#013036;border-bottom:1px solid #eee;">Guests</td><td style="border-bottom:1px solid #eee;">${data.guestCount}</td></tr>` : ''}
        ${data.message ? `<tr><td style="font-weight:bold;color:#013036;vertical-align:top;">Message</td><td style="white-space:pre-wrap;">${data.message}</td></tr>` : ''}
      </table>
      <p style="margin:20px 0 0;color:#666;font-size:13px;">
        💡 Reply directly to this email to respond to the customer.
      </p>
    `),
  });

  // 2. Auto-reply to customer (from no-reply@)
  if (await isAutoReplyEnabled()) {
    await sendEmail('noreply', {
      to: data.email,
      subject: `Catering inquiry received — ${businessName}`,
      html: wrapInTemplate(businessName, `
        <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">Thank you for your catering inquiry, ${data.name}! 🎉</h2>
        <p style="color:#333;line-height:1.6;margin:0 0 16px;">
          We're excited about your event! Our catering team will review your request and get back to you within <strong>24–48 hours</strong> with options and pricing.
        </p>
        ${data.eventType || data.guestCount || data.eventDate ? `
        <div style="background:#f9f9f9;border-radius:8px;padding:16px;margin:0 0 16px;">
          <p style="margin:0;color:#013036;font-weight:bold;font-size:14px;">Your Request Summary:</p>
          ${data.eventType ? `<p style="margin:4px 0 0;color:#666;font-size:14px;">Event: ${data.eventType}</p>` : ''}
          ${data.eventDate ? `<p style="margin:4px 0 0;color:#666;font-size:14px;">Date: ${data.eventDate}</p>` : ''}
          ${data.guestCount ? `<p style="margin:4px 0 0;color:#666;font-size:14px;">Guests: ${data.guestCount}</p>` : ''}
        </div>` : ''}
        <p style="color:#999;font-size:13px;margin:0;">
          This is an automated message. Please do not reply to this email.
        </p>
      `),
    });
  }
}

// ============================================
// PUBLIC: Admin reply to a lead
// Contact  → sends FROM info@
// Catering → sends FROM catering@
// ============================================

export async function sendAdminReply(options: {
  to: string;
  toName: string;
  subject: string;
  message: string;
  type: 'contact' | 'catering';
}): Promise<boolean> {
  const account: AccountType = options.type === 'catering' ? 'catering' : 'info';
  const businessName = await getBusinessName();

  return sendEmail(account, {
    to: options.to,
    subject: options.subject,
    html: wrapInTemplate(businessName, `
      <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">Hello ${options.toName},</h2>
      <div style="color:#333;line-height:1.7;white-space:pre-wrap;">${options.message}</div>
      <p style="margin:24px 0 0;color:#013036;font-weight:bold;">
        Best regards,<br/>
        ${businessName} Team
      </p>
    `),
  });
}
