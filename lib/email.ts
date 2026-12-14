import nodemailer from 'nodemailer';
import { CATERING_NOTIFY_DEFAULT, CATERING_NOTIFY_KEY, euro, niceEventDate, parseEmailList } from '@/lib/catering-offer';
import { INCLUDED_PT, priceLines, totalText, type OrderInfo } from '@/lib/catering-order-format';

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
    attachments?: { filename: string; content: Buffer; contentType?: string }[];
    priority?: 'high' | 'normal' | 'low';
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
    if (options.bcc && !options.to.toLowerCase().split(/\s*,\s*/).includes(options.bcc.toLowerCase())) mailOptions.bcc = options.bcc;
    // 'high' sets X-Priority 1, X-MSMail-Priority High and Importance High (the red "!" in Outlook, Apple Mail and most phone apps)
    if (options.priority) mailOptions.priority = options.priority;
    if (options.attachments && options.attachments.length > 0) mailOptions.attachments = options.attachments;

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
      subject: `We received your message | ${businessName}`,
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
      subject: `Catering inquiry received | ${businessName}`,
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

// ============================================
// PUBLIC: Job application ("Join us" page)
// Notification → FROM no-reply@ → TO jobs@ (BCC anthony@), CV attached
// Confirmation → FROM no-reply@ → TO applicant, in their language
// The receiving address can be changed with JOBS_EMAIL in the server .env.
// ============================================

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const JOB_REPLY: Record<string, { subject: string; hello: string; body: string; keep: string }> = {
  en: {
    subject: 'We received your application',
    hello: 'Thank you, {name}!',
    body: 'We have received your application to join The Happy Salad. We read every application and will contact you if there is a role that fits.',
    keep: 'We keep your application for 6 months and then delete it. To have it deleted sooner, write to info@thehappysalad.com.',
  },
  pt: {
    subject: 'Recebemos a sua candidatura',
    hello: 'Obrigado, {name}!',
    body: 'Recebemos a sua candidatura para fazer parte da equipa The Happy Salad. Lemos todas as candidaturas e entraremos em contacto se houver uma função adequada.',
    keep: 'Guardamos a sua candidatura durante 6 meses e depois apagamo-la. Para a apagar antes, escreva para info@thehappysalad.com.',
  },
  fr: {
    subject: 'Nous avons bien reçu votre candidature',
    hello: 'Merci, {name} !',
    body: 'Nous avons bien reçu votre candidature pour rejoindre The Happy Salad. Nous lisons chaque candidature et vous contacterons si un poste vous correspond.',
    keep: 'Nous conservons votre candidature pendant 6 mois, puis nous la supprimons. Pour la faire supprimer plus tôt, écrivez à info@thehappysalad.com.',
  },
  it: {
    subject: 'Abbiamo ricevuto la tua candidatura',
    hello: 'Grazie, {name}!',
    body: 'Abbiamo ricevuto la tua candidatura per unirti a The Happy Salad. Leggiamo ogni candidatura e ti contatteremo se c\'è un ruolo adatto a te.',
    keep: 'Conserviamo la tua candidatura per 6 mesi, poi la cancelliamo. Per farla cancellare prima, scrivi a info@thehappysalad.com.',
  },
};

export async function sendJobApplicationEmails(data: {
  name: string;
  email: string;
  phone: string;
  positions: string[];
  availability: string;
  message: string;
  locale: string;
  deleteAfter: string;
  cv: { filename: string; content: Buffer; contentType: string } | null;
}) {
  const notifyTo = process.env.JOBS_EMAIL || 'jobs@thehappysalad.com';
  const bcc = getBccRecipient();
  const businessName = await getBusinessName();
  const e = {
    name: escapeHtml(data.name),
    email: escapeHtml(data.email),
    phone: escapeHtml(data.phone),
    positions: escapeHtml(data.positions.join(', ')),
    availability: escapeHtml(data.availability),
    message: escapeHtml(data.message),
  };
  const deleteOn = new Date(data.deleteAfter).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const row = (label: string, value: string, shade: boolean) =>
    `<tr${shade ? ' style="background:#f9f9f9;"' : ''}><td style="font-weight:bold;color:#013036;width:130px;border-bottom:1px solid #eee;vertical-align:top;">${label}</td><td style="border-bottom:1px solid #eee;white-space:pre-wrap;">${value}</td></tr>`;

  // 1. Notification to the hiring inbox, CV attached
  await sendEmail('noreply', {
    to: notifyTo,
    subject: `New job application: ${data.name}${data.positions.length ? ` (${data.positions.join(', ')})` : ''}`,
    // Email is optional on the form; without it, replies go to the phone number
    replyTo: data.email || undefined,
    bcc,
    attachments: data.cv ? [data.cv] : undefined,
    html: wrapInTemplate(businessName, `
      <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">New job application</h2>
      <table width="100%" cellpadding="8" cellspacing="0" style="border:1px solid #eee;border-radius:8px;border-collapse:collapse;">
        ${row('Name', e.name, true)}
        ${row('Phone', e.phone, false)}
        ${row('Email', e.email ? `<a href="mailto:${e.email}" style="color:#F9AF17;">${e.email}</a>` : 'Not given', true)}
        ${row('Position', e.positions || 'Not given', false)}
        ${row('Availability', e.availability || 'Not given', true)}
        ${e.message ? row('About them', e.message, false) : ''}
        ${row('CV', data.cv ? 'Attached to this email' : 'No CV sent', true)}
        ${row('Language', escapeHtml(data.locale.toUpperCase()), false)}
      </table>
      <p style="margin:20px 0 0;color:#666;font-size:13px;">
        ${data.email ? 'Reply to this email to answer the applicant.' : 'The applicant gave no email: contact them by phone.'} The application is also in the admin panel under Job applications, and is deleted automatically on ${deleteOn}.
      </p>
    `),
  });

  // 2. Confirmation to the applicant, in their language (only when they gave an email)
  if (data.email && (await isAutoReplyEnabled())) {
    const r = JOB_REPLY[data.locale] || JOB_REPLY.en;
    await sendEmail('noreply', {
      to: data.email,
      subject: `${r.subject} | ${businessName}`,
      html: wrapInTemplate(businessName, `
        <h2 style="margin:0 0 16px;color:#013036;font-size:20px;">${r.hello.replace('{name}', e.name)}</h2>
        <p style="color:#333;line-height:1.6;margin:0 0 16px;">${r.body}</p>
        <p style="color:#666;line-height:1.6;margin:0 0 16px;font-size:13px;">${r.keep}</p>
      `),
    });
  }
}

// ============================================
// CATERING TABLE ORDER (e.g. Christmas table)
// ============================================

/** Notification for a catering table order, to the catering inbox (bcc as other forms). */
/** Who is told about catering orders: Admin > Pages > Catering offer, else anthony@ and catering@ (plus the catering inbox). */
async function getCateringRecipients(): Promise<string[]> {
  let recipients: string[] = [];
  try {
    const { default: prisma } = await import('@/lib/db');
    const row = await prisma.setting.findUnique({ where: { key: CATERING_NOTIFY_KEY } });
    if (row) {
      let value: unknown = row.value;
      try {
        value = JSON.parse(row.value);
      } catch {
        /* plain text */
      }
      recipients = parseEmailList(value);
    }
  } catch {
    /* fall back below */
  }
  if (recipients.length === 0) recipients = [...CATERING_NOTIFY_DEFAULT];
  const cateringInbox = getAccountEmail('catering');
  if (cateringInbox && !recipients.includes(cateringInbox.toLowerCase())) recipients.push(cateringInbox.toLowerCase());
  return recipients;
}

export async function sendCateringOrderEmail({ id, info }: { id?: string; info: OrderInfo }) {
  const recipients = await getCateringRecipients();
  const businessName = await getBusinessName();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com').replace(/\/$/, '');
  const adminUrl = `${siteUrl}/admin/catering-orders${id ? `?id=${encodeURIComponent(id)}` : ''}`;
  const digits = info.phone.replace(/[^0-9]/g, '');
  const waNumber = digits.length === 9 ? `351${digits}` : digits;
  const e = escapeHtml;
  const when = niceEventDate(info.time ? `${info.date} ${info.time}` : info.date);
  const kind = info.quoted ? 'PEDIDO DE ORÇAMENTO' : 'NOVO PEDIDO';
  const how = info.fulfilment === 'delivery' ? 'Entrega e montagem' : 'Levantamento no restaurante';
  const total = totalText(info);

  const heading = (text: string) =>
    `<p style="margin:26px 0 8px;font-size:12px;font-weight:bold;letter-spacing:1px;color:#8a9a9c;text-transform:uppercase;">${text}</p>`;
  const row = (label: string, value: string) =>
    `<tr><td style="padding:7px 12px 7px 0;color:#6b7c7e;font-size:14px;vertical-align:top;white-space:nowrap;width:120px;">${label}</td><td style="padding:7px 0;color:#013036;font-size:15px;vertical-align:top;">${value}</td></tr>`;
  const table = (rows: string) => `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;">${rows}</table>`;

  const customerRows = [
    row('Nome', `<strong>${e(info.name)}</strong>`),
    row(
      'Telefone',
      `<a href="tel:${e(info.phone)}" style="color:#013036;">${e(info.phone)}</a>${waNumber ? ` &nbsp;·&nbsp; <a href="https://wa.me/${waNumber}" style="color:#1a7f37;font-weight:bold;">WhatsApp</a>` : ''}`,
    ),
    row('Email', info.email ? `<a href="mailto:${e(info.email)}" style="color:#013036;">${e(info.email)}</a>` : '<span style="color:#8a9a9c;">Não indicado</span>'),
    info.company ? row('Empresa', e(info.company)) : '',
    info.nif ? row('NIF', e(info.nif)) : '',
    info.address ? row(info.fulfilment === 'delivery' ? 'Morada de entrega' : 'Morada', e(info.address)) : '',
  ].join('');

  const orderRows = [
    row('Escolha', `<strong>${e(info.optionName_pt)}</strong> para ${info.people} pessoas`),
    info.salads.length ? row('Saladas', info.salads.map((s) => `${e(s.name)} <span style="color:#8a9a9c;">(${euro(s.price)}/pessoa)</span>`).join('<br>')) : '',
    info.option === 'party' ? row('Incluído', e(INCLUDED_PT)) : '',
    info.option === 'bar' ? row('Salad bar', 'Os convidados montam a sua salada: 2 bases, molho, crocante, 3 toppings e 1 premium') : '',
    info.extras.length ? row('Extras', info.extras.map((x) => e(x.name_pt)).join('<br>')) : '',
  ].join('');

  const priceRows =
    priceLines(info, 'pt')
      .map(
        ([label, amount]) =>
          `<tr><td style="padding:6px 12px 6px 0;color:#013036;font-size:14px;">${e(label)}</td><td style="padding:6px 0;color:#013036;font-size:14px;text-align:right;white-space:nowrap;${amount.startsWith('-') ? 'color:#1a7f37;' : ''}">${e(amount)}</td></tr>`,
      )
      .join('') +
    (info.code.typed && !info.code.ok
      ? `<tr><td colspan="2" style="padding:6px 0;color:#C8102E;font-size:13px;">Código escrito "${e(info.code.typed)}": não é válido, sem desconto</td></tr>`
      : '') +
    (total
      ? `<tr><td style="padding:10px 12px 4px 0;border-top:1px solid #e3e8e8;color:#013036;font-size:15px;font-weight:bold;">${info.quoted ? 'Total dos extras' : 'Total indicativo'}</td><td style="padding:10px 0 4px;border-top:1px solid #e3e8e8;color:#013036;font-size:18px;font-weight:bold;text-align:right;white-space:nowrap;">${e(total)}</td></tr>`
      : '') +
    (info.fulfilment === 'delivery' ? `<tr><td colspan="2" style="padding:2px 0;color:#8a9a9c;font-size:12px;">+ entrega e montagem, a confirmar</td></tr>` : '');

  await sendEmail('noreply', {
    to: recipients.join(', '),
    subject: `${kind} CATERING | ${info.people} pessoas | ${when} | ${info.name}`,
    replyTo: info.email || undefined,
    bcc: getBccRecipient(),
    priority: 'high',
    html: wrapInTemplate(businessName, `
      <p style="margin:0 0 6px;color:#C8102E;font-weight:bold;font-size:12px;letter-spacing:1px;">${kind} CATERING</p>
      <h2 style="margin:0 0 6px;color:#013036;font-size:22px;">${e(info.optionName_pt)} · ${info.people} pessoas</h2>
      <p style="margin:0 0 16px;color:#013036;font-size:16px;"><strong>${e(when)}</strong> &nbsp;·&nbsp; ${how}</p>
      <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background:#F4F8F1;border-radius:12px;">
        <tr>
          <td style="padding:14px 16px;color:#013036;font-size:14px;">${info.quoted && !total ? 'Preço' : 'Total indicativo'}${info.code.ok ? `<br><span style="color:#1a7f37;font-size:13px;">com o código ${e(info.code.code)} (-${info.code.percent}%)</span>` : ''}</td>
          <td style="padding:14px 16px;color:#013036;font-size:24px;font-weight:bold;text-align:right;white-space:nowrap;">${total ? e(total) : 'a orçamentar'}</td>
        </tr>
      </table>
      ${heading('Cliente')}${table(customerRows)}
      ${heading('Pedido')}${table(orderRows)}
      ${heading('Preço')}${table(priceRows)}
      ${info.note ? `${heading('Nota do cliente')}<p style="margin:0;padding:12px 14px;background:#FFF8E6;border-radius:10px;color:#013036;font-size:15px;white-space:pre-line;">${e(info.note)}</p>` : ''}
      <p style="margin:26px 0 0;"><a href="${adminUrl}" style="display:inline-block;background:#F9AF17;color:#013036;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px;">Abrir no admin</a></p>
      <p style="margin:14px 0 0;color:#8a9a9c;font-size:12px;">Preço indicativo: confirme com o cliente as saladas, a hora, a entrega e o preço final.</p>
    `),
  });
}

// ============================================
// Catering: payment received through a Stripe payment link
// ============================================
export async function sendCateringPaidEmail(data: { id: string; name: string; amount: string; option: string; people: string; when: string; test: boolean }) {
  const recipients = await getCateringRecipients();
  const businessName = await getBusinessName();
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com').replace(/\/$/, '');
  const adminUrl = `${siteUrl}/admin/catering-orders?id=${encodeURIComponent(data.id)}`;
  const e = escapeHtml;
  await sendEmail('noreply', {
    to: recipients.join(', '),
    subject: `${data.test ? '[TESTE] ' : ''}PAGAMENTO RECEBIDO | ${data.amount} | ${data.name} | ${data.when}`,
    priority: 'high',
    html: wrapInTemplate(businessName, `
      <p style="margin:0 0 6px;color:#1a7f37;font-weight:bold;font-size:12px;letter-spacing:1px;">PAGAMENTO RECEBIDO${data.test ? ' (MODO DE TESTE)' : ''}</p>
      <h2 style="margin:0 0 6px;color:#013036;font-size:22px;">${e(data.amount)} · ${e(data.name)}</h2>
      <p style="margin:0 0 16px;color:#013036;font-size:16px;">${e(data.option)}${data.people ? ` · ${e(data.people)} pessoas` : ''}${data.when ? ` · <strong>${e(data.when)}</strong>` : ''}</p>
      <p style="margin:0 0 16px;color:#333;font-size:15px;">O pedido foi marcado como <strong>Pago</strong> em Catering orders.</p>
      <p style="margin:20px 0 0;"><a href="${adminUrl}" style="display:inline-block;background:#F9AF17;color:#013036;font-weight:bold;text-decoration:none;padding:12px 22px;border-radius:999px;">Abrir no admin</a></p>
    `),
  });
}
