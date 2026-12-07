const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const EmailLog = require('../models/EmailLog');

let customTestTransport = null;

function sanitizeEmailError(msg) {
  let cleaned = String(msg || 'Email delivery failed')
    .replace(/xkeysib-[A-Za-z0-9_-]+/gi, '[REDACTED_KEY]')
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+/gi, 'script.google.com/macros/s/[REDACTED]')
    .replace(/\b\d{6}\b/g, '[REDACTED_CODE]');
  const appScriptSecret = (process.env.GMAIL_APPS_SCRIPT_SECRET || '').trim();
  if (appScriptSecret) {
    cleaned = cleaned.split(appScriptSecret).join('[REDACTED_SECRET]');
  }
  return cleaned.slice(0, 240);
}

async function recordEmailLog({
  recipientEmail,
  emailType,
  status,
  provider = 'brevo',
  providerMessageId = null,
  errorMessage = null,
}) {
  try {
    if (mongoose.connection.readyState !== 1) return null;
    return await EmailLog.create({
      recipientEmail: String(recipientEmail || '').trim().toLowerCase(),
      emailType,
      status,
      provider,
      providerMessageId: providerMessageId ? String(providerMessageId).trim().replace(/^<|>$/g, '') : null,
      errorMessage: errorMessage ? sanitizeEmailError(errorMessage) : null,
      sentAt: new Date(),
    });
  } catch (logErr) {
    console.error('[EmailLog] Failed to persist email log:', logErr.message);
    return null;
  }
}

function setTestEmailTransport(fn) {
  customTestTransport = typeof fn === 'function' ? fn : null;
}

function isProductionEnv() {
  return (process.env.NODE_ENV || '').toLowerCase() === 'production';
}

function isConsoleOtpMode() {
  return (process.env.OTP_DELIVERY_MODE || '').trim().toLowerCase() === 'console';
}

function isGmailOtpMode() {
  return (process.env.OTP_DELIVERY_MODE || '').trim().toLowerCase() === 'gmail';
}

function isGmailAppsScriptConfigured() {
  return Boolean((process.env.GMAIL_APPS_SCRIPT_URL || '').trim() && (process.env.GMAIL_APPS_SCRIPT_SECRET || '').trim());
}

function isGmailConfigured() {
  if (isGmailAppsScriptConfigured()) return true;
  return Boolean((process.env.GMAIL_USER || '').trim() && (process.env.GMAIL_APP_PASSWORD || '').trim());
}

function getActiveEmailProvider() {
  return (process.env.EMAIL_PROVIDER || (isProductionEnv() ? 'brevo' : 'dev')).trim().toLowerCase();
}

function getBrevoSender() {
  return {
    email: (process.env.BREVO_SENDER_EMAIL || '2221684@iub.edu.bd').trim(),
    name: (process.env.BREVO_SENDER_NAME || 'Speed Auto Care Support').trim(),
  };
}

function isEmailProviderConfigured() {
  if (isGmailOtpMode()) {
    return isGmailConfigured();
  }
  const provider = (process.env.EMAIL_PROVIDER || 'brevo').trim().toLowerCase();
  if (provider === 'gmail' || provider === 'gmail-smtp') {
    return isGmailConfigured();
  }
  if (provider === 'brevo') {
    const sender = getBrevoSender();
    return Boolean(process.env.BREVO_API_KEY && sender.email);
  }
  return false;
}

function isDevOtpMode() {
  if (isProductionEnv() || isGmailOtpMode()) return false;
  const provider = (process.env.EMAIL_PROVIDER || 'dev').toLowerCase();
  return provider === 'dev' || !process.env.BREVO_API_KEY;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapBrandedTemplate({ title, preheader, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1120;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
  <span style="display:none!important;visibility:hidden;opacity:0;color:transparent;height:0;width:0;">${escapeHtml(preheader || title)}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b1120;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#111827;border:1px solid rgba(217,164,65,0.45);border-radius:14px;overflow:hidden;">
          <tr>
            <td style="padding:22px 28px;background:linear-gradient(135deg,#111827 0%,#1e293b 100%);border-bottom:1px solid rgba(217,164,65,0.35);">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;padding:6px 12px;border-radius:8px;background:rgba(217,164,65,0.16);border:1px solid rgba(217,164,65,0.5);color:#f2b84b;font-weight:800;font-size:18px;letter-spacing:0.5px;">
                      Speed Auto Care
                    </span>
                  </td>
                  <td align="right" style="color:#94a3b8;font-size:12px;">
                    Smart Vehicle Care Portal
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 28px;background-color:#0f172a;border-top:1px solid rgba(255,255,255,0.08);color:#94a3b8;font-size:12px;text-align:center;">
              Speed Auto Care Workshop &bull; Automated Service Notification<br />
              Please do not reply directly to this automated email.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendViaBrevo({ to, toName, subject, html, text }) {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) {
    throw new Error('Brevo email service is not configured: BREVO_API_KEY is missing.');
  }

  const sender = getBrevoSender();
  const recipients = (Array.isArray(to) ? to : [to]).map((emailAddr) => ({
    email: String(emailAddr).trim(),
    ...(toName ? { name: String(toName).trim() } : {}),
  }));

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      sender,
      to: recipients,
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  const resBody = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(resBody?.message || `Brevo API error (${response.status})`);
  }

  const messageId = resBody?.messageId || null;
  if ((process.env.NODE_ENV || '').toLowerCase() !== 'test') {
    console.info(`[Email] Brevo transactional email sent (subject: "${subject}", messageId: ${messageId || 'n/a'})`);
  }
  return { id: messageId, provider: 'brevo' };
}

async function sendViaGmailAppsScript({ to, subject, html, text, attachments = [] }) {
  const scriptUrl = (process.env.GMAIL_APPS_SCRIPT_URL || '').trim();
  const scriptSecret = (process.env.GMAIL_APPS_SCRIPT_SECRET || '').trim();
  if (!scriptUrl || !scriptSecret) {
    throw new Error('Gmail Apps Script is not configured: GMAIL_APPS_SCRIPT_URL or GMAIL_APPS_SCRIPT_SECRET is missing.');
  }

  const encodedAttachments = Array.isArray(attachments)
    ? attachments.map((att) => ({
        filename: att.filename,
        contentType: att.contentType || 'application/pdf',
        contentBase64: Buffer.isBuffer(att.content) ? att.content.toString('base64') : String(att.content || ''),
      }))
    : [];

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      redirect: 'follow',
      signal: controller.signal,
      body: JSON.stringify({
        secret: scriptSecret,
        to: String(to || '').trim(),
        subject: String(subject || ''),
        htmlBody: String(html || ''),
        textBody: String(text || ''),
        senderName: 'Speed Auto Care',
        attachments: encodedAttachments,
      }),
    });

    const rawText = await response.text();
    let parsed = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }

    if (!response.ok || !parsed || parsed.ok !== true) {
      throw new Error(parsed?.error || `Gmail Apps Script error (${response.status})`);
    }

    const messageId = parsed.messageId || `apps_script_${Date.now()}`;
    if ((process.env.NODE_ENV || '').toLowerCase() !== 'test') {
      console.info(`[Email] Gmail Apps Script email sent (subject: "${subject}", messageId: ${messageId})`);
    }
    return { id: messageId, provider: 'gmail-apps-script' };
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Gmail Apps Script request timed out');
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function sendViaGmail({ to, subject, html, text, attachments = [], from = null }) {
  if (isGmailAppsScriptConfigured()) {
    return await sendViaGmailAppsScript({ to, subject, html, text, attachments });
  }

  const gmailUser = (process.env.GMAIL_USER || '').trim();
  const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  if (!gmailUser || !gmailPass) {
    throw new Error('Gmail SMTP is not configured: GMAIL_USER or GMAIL_APP_PASSWORD is missing.');
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: gmailUser,
      pass: gmailPass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const info = await transporter.sendMail({
    from: from || `Speed Auto Care <${gmailUser}>`,
    to,
    subject,
    text,
    html,
    ...(Array.isArray(attachments) && attachments.length > 0 ? { attachments } : {}),
  });

  const messageId = info?.messageId || null;
  if ((process.env.NODE_ENV || '').toLowerCase() !== 'test') {
    console.info(`[Email] Gmail SMTP email sent (subject: "${subject}", messageId: ${messageId || 'n/a'})`);
  }
  return { id: messageId, provider: 'gmail-smtp' };
}

async function sendEmail({ to, toName, subject, html, text, forceProvider = null }) {
  const sender = getBrevoSender();
  const from = `${sender.name} <${sender.email}>`;
  const provider = (forceProvider || getActiveEmailProvider()).toLowerCase();

  if (customTestTransport) {
    return await customTestTransport({ from, sender, to, toName, subject, html, text, provider });
  }

  if (provider === 'gmail' || provider === 'gmail-smtp') {
    return await sendViaGmail({ to, subject, html, text });
  }

  if (isDevOtpMode() && provider !== 'brevo') {
    return { id: `dev_${Date.now()}`, provider: 'dev-local' };
  }

  if (provider === 'brevo') {
    if (!process.env.BREVO_API_KEY && !isProductionEnv() && isDevOtpMode()) {
      return { id: `dev_${Date.now()}`, provider: 'dev-local' };
    }
    return await sendViaBrevo({ to, toName, subject, html, text });
  }

  throw new Error(`Unsupported EMAIL_PROVIDER: ${provider}`);
}

async function sendVerificationOtpEmail({ to, name, otp, expiresMinutes = 5 }) {
  const safeName = escapeHtml(name || 'Speed Auto Care User');
  const safeOtp = escapeHtml(otp);
  const subject = 'Speed Auto Care – Verify Your Email Address (OTP)';

  const bodyHtml = `
    <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;">Verify your email address</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;font-size:15px;line-height:1.6;">
      Hello ${safeName},<br />
      Thank you for registering with <strong>Speed Auto Care</strong>. Use the 6-digit verification code below to activate your account:
    </p>
    <div style="margin:22px 0;padding:18px;text-align:center;background-color:#0f172a;border:1px solid rgba(217,164,65,0.5);border-radius:10px;">
      <span style="font-size:32px;font-weight:800;letter-spacing:8px;color:#f2b84b;">${safeOtp}</span>
    </div>
    <p style="margin:0 0 10px;color:#cbd5e1;font-size:14px;line-height:1.6;">
      This code will expire in <strong>${expiresMinutes} minutes</strong>.
    </p>
    <p style="margin:0;color:#94a3b8;font-size:13px;line-height:1.5;">
      If you did not create a Speed Auto Care account, you can safely ignore this email.
    </p>
  `;

  const html = wrapBrandedTemplate({
    title: subject,
    preheader: `Your Speed Auto Care verification code is valid for ${expiresMinutes} minutes.`,
    bodyHtml,
  });

  const text = [
    `Hello ${name || 'Speed Auto Care User'},`,
    '',
    'Thank you for registering with Speed Auto Care.',
    `Your 6-digit email verification OTP is: ${otp}`,
    `This code expires in ${expiresMinutes} minutes.`,
    '',
    'If you did not create a Speed Auto Care account, please ignore this email.',
  ].join('\n');

  const forceProvider = isGmailOtpMode() ? 'gmail-smtp' : null;
  const activeProvider = forceProvider || getActiveEmailProvider();
  const loggedProvider = activeProvider === 'gmail' ? 'gmail-smtp' : activeProvider;

  try {
    const result = await sendEmail({ to, toName: name, subject, html, text, forceProvider });
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Registration OTP',
      status: result?.provider === 'dev-local' ? 'Unknown' : 'Sent',
      provider: result?.provider || loggedProvider,
      providerMessageId: result?.id || null,
    });
    return result;
  } catch (err) {
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Registration OTP',
      status: 'Failed',
      provider: loggedProvider,
      errorMessage: err.message,
    });
    throw err;
  }
}

async function sendBookingAcceptedEmail({
  to,
  ownerName,
  bookingId,
  vehicleModel,
  vehicleReg,
  serviceName,
  bookingDate,
  technicianName,
  workshopName,
  workshopContact,
  acceptedAt,
  bookingStatus = 'ACCEPTED',
}) {
  const normalizedStatus = String(bookingStatus || 'ACCEPTED').toUpperCase();
  const isStarted = normalizedStatus === 'IN PROGRESS';
  const subject = isStarted
    ? 'Speed Auto Care – Your Vehicle Service Has Started!'
    : 'Speed Auto Care – Your Service Booking Has Been Accepted!';
  const heading = isStarted
    ? 'Your Vehicle Service Has Started'
    : 'Your Service Booking Has Been Accepted';
  const introLine = isStarted
    ? 'Good news! Work on your Speed Auto Care vehicle service has now started.'
    : 'Good news! Your Speed Auto Care service booking has been accepted.';

  const formattedBookingDate = bookingDate
    ? new Date(bookingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Scheduled upon arrival';
  const formattedActionAt = acceptedAt
    ? new Date(acceptedAt).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : new Date().toLocaleString();

  const bodyHtml = `
    <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;">${escapeHtml(heading)}</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;font-size:15px;line-height:1.6;">
      Hello ${escapeHtml(ownerName)},<br /><br />
      ${escapeHtml(introLine)}<br />
      Your assigned Service Technician is <strong style="color:#f2b84b;">${escapeHtml(technicianName)}</strong>.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:18px 0;background-color:#0f172a;border:1px solid rgba(217,164,65,0.35);border-radius:10px;">
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Booking ID</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(bookingId)}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Vehicle</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(vehicleModel)}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Registration No.</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(vehicleReg || 'N/A')}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Service</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(serviceName)}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Technician</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#f2b84b;font-weight:700;font-size:13px;">${escapeHtml(technicianName)}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Workshop</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-size:13px;">${escapeHtml(workshopName)}${workshopContact ? ` (${escapeHtml(workshopContact)})` : ''}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Booking Date</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-size:13px;">${escapeHtml(formattedBookingDate)}</td></tr>
      <tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Updated At</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-size:13px;">${escapeHtml(formattedActionAt)}</td></tr>
      <tr><td style="padding:10px 16px;color:#94a3b8;font-size:13px;">Status</td><td style="padding:10px 16px;color:#22c55e;font-weight:800;font-size:13px;">${escapeHtml(normalizedStatus)}</td></tr>
    </table>
    <p style="margin:16px 0 0;color:#cbd5e1;font-size:14px;">
      Thank you for choosing <strong>Speed Auto Care</strong>!
    </p>
  `;

  const html = wrapBrandedTemplate({
    title: subject,
    preheader: `Your Speed Auto Care booking (${bookingId}) is ${normalizedStatus} with ${technicianName}.`,
    bodyHtml,
  });

  const text = [
    `Hello ${ownerName},`,
    '',
    introLine,
    `Your assigned Service Technician is ${technicianName}.`,
    '',
    'Your booking details are listed below.',
    `Booking ID: ${bookingId}`,
    `Vehicle: ${vehicleModel}`,
    `Registration No.: ${vehicleReg || 'N/A'}`,
    `Service: ${serviceName}`,
    `Technician: ${technicianName}`,
    `Workshop: ${workshopName}${workshopContact ? ` (${workshopContact})` : ''}`,
    `Booking Date: ${formattedBookingDate}`,
    `Updated At: ${formattedActionAt}`,
    `Status: ${normalizedStatus}`,
    '',
    'Thank you for choosing Speed Auto Care!',
  ].join('\n');

  try {
    const result = await sendEmail({ to, toName: ownerName, subject, html, text });
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Booking Notification',
      status: result?.provider === 'dev-local' ? 'Unknown' : 'Sent',
      provider: result?.provider || 'brevo',
      providerMessageId: result?.id || null,
    });
    return result;
  } catch (err) {
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Booking Notification',
      status: 'Failed',
      provider: 'brevo',
      errorMessage: err.message,
    });
    throw err;
  }
}

async function sendTechnicianNewBookingEmail({
  to,
  technicianName,
  bookingId,
  ownerName,
  vehicleModel,
  serviceName,
  bookingDate,
}) {
  const subject = 'Speed Auto Care – New Service Booking in Pending Queue';
  const formattedDate = bookingDate
    ? new Date(bookingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : 'Flexible';

  const bodyHtml = `
    <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;">New Service Booking Received</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;font-size:15px;line-height:1.6;">
      Hello ${escapeHtml(technicianName || 'Technician')},<br />
      A new service booking has been submitted and is waiting in your Pending Queue:
    </p>
    <p style="margin:0;color:#cbd5e1;font-size:14px;line-height:1.7;">
      <strong>Booking ID:</strong> ${escapeHtml(bookingId)}<br />
      <strong>Owner:</strong> ${escapeHtml(ownerName)}<br />
      <strong>Vehicle:</strong> ${escapeHtml(vehicleModel)}<br />
      <strong>Service:</strong> ${escapeHtml(serviceName)}<br />
      <strong>Preferred Date:</strong> ${escapeHtml(formattedDate)}
    </p>
  `;

  const html = wrapBrandedTemplate({
    title: subject,
    preheader: `New booking ${bookingId} from ${ownerName}`,
    bodyHtml,
  });

  const text = [
    `Hello ${technicianName || 'Technician'},`,
    '',
    'A new service booking is waiting in your Pending Queue:',
    `Booking ID: ${bookingId}`,
    `Owner: ${ownerName}`,
    `Vehicle: ${vehicleModel}`,
    `Service: ${serviceName}`,
    `Preferred Date: ${formattedDate}`,
  ].join('\n');

  return await sendEmail({ to, toName: technicianName, subject, html, text });
}

async function sendBookingConfirmationViaGmail({
  to,
  ownerName,
  orderId,
  vehicleDisplay,
  servicesDisplay,
  scheduledDisplay,
  workshopDisplay,
  technicianName,
}) {
  const subject = `Car Service Booking Confirmed - Speed Auto Care (#${orderId})`;
  const safeName = ownerName || 'Customer';

  const summaryLines = [
    `- Order ID: #${orderId}`,
    vehicleDisplay ? `- Vehicle: ${vehicleDisplay}` : null,
    servicesDisplay ? `- Service(s): ${servicesDisplay}` : null,
    scheduledDisplay ? `- Scheduled Date & Time: ${scheduledDisplay}` : null,
    workshopDisplay ? `- Service Location / Bay: ${workshopDisplay}` : null,
    `- Assigned Technician: ${technicianName}`,
  ].filter(Boolean);

  const summaryHtmlRows = [
    `<tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Order ID</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">#${escapeHtml(orderId)}</td></tr>`,
    vehicleDisplay ? `<tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Vehicle</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(vehicleDisplay)}</td></tr>` : '',
    servicesDisplay ? `<tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Service(s)</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(servicesDisplay)}</td></tr>` : '',
    scheduledDisplay ? `<tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Scheduled Date &amp; Time</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-size:13px;">${escapeHtml(scheduledDisplay)}</td></tr>` : '',
    workshopDisplay ? `<tr><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Service Location / Bay</td><td style="padding:10px 16px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-size:13px;">${escapeHtml(workshopDisplay)}</td></tr>` : '',
    `<tr><td style="padding:10px 16px;color:#94a3b8;font-size:13px;">Assigned Technician</td><td style="padding:10px 16px;color:#f2b84b;font-weight:700;font-size:13px;">${escapeHtml(technicianName)}</td></tr>`,
  ].filter(Boolean).join('');

  const bodyHtml = `
    <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;">Car Service Booking Confirmed</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;font-size:15px;line-height:1.6;">
      Hi ${escapeHtml(safeName)},<br /><br />
      Good news! Your car service request on Speed Auto Care has been confirmed by our service technician.
    </p>
    <p style="margin:0 0 8px;color:#f2b84b;font-weight:700;font-size:14px;">Booking Summary:</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 18px;background-color:#0f172a;border:1px solid rgba(217,164,65,0.35);border-radius:10px;">
      ${summaryHtmlRows}
    </table>
    <p style="margin:0 0 8px;color:#ffffff;font-weight:700;font-size:14px;">What to expect next:</p>
    <p style="margin:0 0 14px;color:#cbd5e1;font-size:14px;line-height:1.6;">
      Please arrive 10–15 minutes before your scheduled time with your vehicle keys and registration details.<br /><br />
      If you need to reschedule or add any extra work, please contact Speed Auto Care Support.
    </p>
    <p style="margin:0;color:#cbd5e1;font-size:14px;">
      Thank you for choosing Speed Auto Care.<br />
      <strong>Speed Auto Care Team</strong>
    </p>
  `;

  const html = wrapBrandedTemplate({
    title: subject,
    preheader: `Booking #${orderId} confirmed by ${technicianName}`,
    bodyHtml,
  });

  const text = [
    `Hi ${safeName},`,
    '',
    'Good news! Your car service request on Speed Auto Care has been confirmed by our service technician.',
    '',
    'Booking Summary:',
    ...summaryLines,
    '',
    'What to expect next:',
    '',
    'Please arrive 10–15 minutes before your scheduled time with your vehicle keys and registration details.',
    '',
    'If you need to reschedule or add any extra work, please contact Speed Auto Care Support.',
    '',
    'Thank you for choosing Speed Auto Care.',
    '',
    'Speed Auto Care Team',
  ].join('\n');

  const activeProvider = getActiveEmailProvider();
  const useGmail = activeProvider === 'gmail' || activeProvider === 'gmail-smtp' || isGmailAppsScriptConfigured();
  const fallbackProvider = useGmail
    ? (isGmailAppsScriptConfigured() ? 'gmail-apps-script' : 'gmail-smtp')
    : activeProvider;

  try {
    let info;
    if (customTestTransport) {
      info = await customTestTransport({
        from: process.env.GMAIL_USER || 'Speed Auto Care <noreply@Speed Auto Care.local>',
        to,
        subject,
        html,
        text,
        provider: 'gmail-smtp',
      });
    } else if (useGmail) {
      info = await sendViaGmail({ to, subject, html, text });
    } else {
      info = await sendEmail({ to, toName: safeName, subject, html, text });
    }

    const messageId = info?.messageId || info?.id || null;
    const usedProvider = info?.provider || fallbackProvider;
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Booking Notification',
      status: usedProvider === 'dev-local' ? 'Unknown' : 'Sent',
      provider: usedProvider,
      providerMessageId: messageId,
    });
    return { id: messageId, provider: usedProvider };
  } catch (err) {
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Booking Notification',
      status: 'Failed',
      provider: fallbackProvider,
      errorMessage: err.message,
    });
    throw err;
  }
}

async function sendInvoiceEmailViaGmail({
  to,
  ownerName,
  bookingRef,
  invoiceNumber,
  vehicleDetails,
  serviceSummary,
  grandTotal,
  workshopName,
  pdfBuffer,
  invoice = null,
}) {
  const from = 'CarCareX <carcarex.support@gmail.com>';
  const subject = `Your CarCareX Service Invoice - Booking #${bookingRef}`;
  const safeName = ownerName || invoice?.customerName || 'Customer';
  const formatBdt = (val) =>
    `BDT ${Number(val || 0).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  const formattedTotal = formatBdt(grandTotal ?? invoice?.grandTotal);

  const invDate = invoice?.invoiceDate
    ? new Date(invoice.invoiceDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  const items = Array.isArray(invoice?.items) ? invoice.items : [];

  const itemRowsHtml = items.length > 0
    ? `
      <p style="margin:16px 0 8px;color:#f2b84b;font-weight:700;font-size:14px;">Service &amp; Parts Breakdown</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 16px;background-color:#0f172a;border:1px solid rgba(217,164,65,0.35);border-radius:10px;border-collapse:collapse;">
        <thead>
          <tr style="background-color:rgba(217,164,65,0.12);">
            <th align="left" style="padding:9px 12px;color:#f2b84b;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Description</th>
            <th align="right" style="padding:9px 12px;color:#f2b84b;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Unit</th>
            <th align="right" style="padding:9px 12px;color:#f2b84b;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Qty</th>
            <th align="right" style="padding:9px 12px;color:#f2b84b;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Total</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map(
              (it) => `
            <tr>
              <td style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-size:13px;">${escapeHtml(it.description)}</td>
              <td align="right" style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);color:#cbd5e1;font-size:13px;">${escapeHtml(formatBdt(it.unitPrice))}</td>
              <td align="right" style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);color:#cbd5e1;font-size:13px;">${escapeHtml(String(it.quantity))}</td>
              <td align="right" style="padding:8px 12px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(formatBdt(it.rowTotal ?? Number(it.unitPrice || 0) * Number(it.quantity || 1)))}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>`
    : '';

  const detailRow = (label, value, highlight = false) =>
    value
      ? `<tr><td style="padding:9px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;width:38%;">${label}</td><td style="padding:9px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:${highlight ? '#f2b84b' : '#ffffff'};font-weight:${highlight ? '800' : '600'};font-size:13px;">${escapeHtml(String(value))}</td></tr>`
      : '';

  const paidBadgeHtml = (() => {
    const statusRaw =
      invoice?.paymentStatus !== undefined && invoice?.paymentStatus !== null && String(invoice.paymentStatus).trim() !== ''
        ? String(invoice.paymentStatus).trim().toLowerCase()
        : String(invoice?.paymentMethod || '').trim().toLowerCase();
    const isPaid = Boolean(statusRaw && statusRaw !== 'unpaid' && statusRaw !== 'pending');
    if (!isPaid) return '';
    return `<span style="display:inline-block;margin-left:10px;padding:3px 10px;border-radius:999px;background:rgba(21,128,61,0.2);border:1px solid #22c55e;color:#4ade80;font-size:11px;font-weight:800;letter-spacing:0.8px;vertical-align:middle;">PAID</span>`;
  })();

  const invoiceLogoUrl = process.env.FRONTEND_URL
    ? `${process.env.FRONTEND_URL.replace(/\/+$/, '')}/speed-autocare-invoice-logo.jpg`
    : '';

  const invoiceHeaderHtml = invoiceLogoUrl
    ? `<div style="margin:0 0 14px;padding:10px 14px;background-color:#ffffff;border-radius:10px;border:1px solid rgba(217,164,65,0.45);display:inline-block;">
        <img src="${escapeHtml(invoiceLogoUrl)}" alt="Speed Auto Care" style="height:46px;width:auto;display:block;" />
      </div>`
    : '';

  const bodyHtml = `
    ${invoiceHeaderHtml}
    <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;">Your Service Job &amp; Invoice Summary ${paidBadgeHtml}</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;font-size:15px;line-height:1.6;">
      Hello ${escapeHtml(safeName)},<br /><br />
      Your vehicle service has been completed and finalized. Below are your complete job, diagnosis, and invoice details:
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 16px;background-color:#0f172a;border:1px solid rgba(217,164,65,0.35);border-radius:10px;">
      ${detailRow('Booking ID', `#${bookingRef}`)}
      ${detailRow('Invoice Number', invoiceNumber)}
      ${detailRow('Invoice Date', invDate)}
      ${detailRow('Customer Name', safeName)}
      ${detailRow('Customer Phone', invoice?.customerPhone)}
      ${detailRow('Customer Address', invoice?.customerAddress)}
      ${detailRow('Vehicle', vehicleDetails)}
      ${detailRow('Current Mileage', invoice?.currentMileage !== undefined ? `${Number(invoice.currentMileage).toLocaleString('en-US')} km` : '')}
      ${detailRow('Diagnosis Summary', invoice?.diagnosisSummary)}
      ${detailRow('Work Performed', invoice?.workPerformed || serviceSummary)}
      ${detailRow('Parts Replaced / Serviced', invoice?.partsReplaced)}
      ${detailRow('Assigned Technician', invoice?.assignedTechnicianName)}
      ${detailRow('Workshop Name', workshopName || invoice?.workshopName || 'Speed Auto Care Workshop')}
      ${detailRow('Workshop Phone', invoice?.workshopPhone)}
      ${detailRow('Workshop Address', invoice?.workshopAddress)}
      ${detailRow('Payment Method', invoice?.paymentMethod)}
      ${detailRow('Reference / Transaction ID', invoice?.transactionRef)}
      ${detailRow('Subtotal', invoice ? formatBdt(invoice.subtotal) : '')}
      ${detailRow('VAT / Tax', invoice ? formatBdt(invoice.vatAmount) : '')}
      ${detailRow('Discount', invoice && Number(invoice.discount || 0) > 0 ? `- ${formatBdt(invoice.discount)}` : '')}
      ${detailRow('Grand Total', formattedTotal, true)}
      ${detailRow('Terms &amp; Warranty', invoice?.termsAndWarranty)}
    </table>
    ${itemRowsHtml}
    <p style="margin:0;color:#cbd5e1;font-size:14px;line-height:1.6;">
      Thank you for choosing <strong>${escapeHtml(workshopName || invoice?.workshopName || 'Speed Auto Care')}</strong>. You can also view and download your invoice anytime from your Owner Dashboard.
    </p>
  `;

  const html = wrapBrandedTemplate({
    title: subject,
    preheader: `Invoice ${invoiceNumber} for Booking #${bookingRef} (${formattedTotal})`,
    bodyHtml,
  });

  const itemLinesText = items.map(
    (it) => `- ${it.description}: ${it.quantity} x ${formatBdt(it.unitPrice)} = ${formatBdt(it.rowTotal ?? Number(it.unitPrice || 0) * Number(it.quantity || 1))}`
  );

  const text = [
    `Hello ${safeName},`,
    '',
    'Your vehicle service has been completed and finalized. Here are your complete job & invoice details:',
    '',
    `Booking ID: #${bookingRef}`,
    `Invoice Number: ${invoiceNumber}`,
    `Invoice Date: ${invDate}`,
    `Customer Name: ${safeName}`,
    invoice?.customerPhone ? `Customer Phone: ${invoice.customerPhone}` : null,
    invoice?.customerAddress ? `Customer Address: ${invoice.customerAddress}` : null,
    `Vehicle: ${vehicleDetails}`,
    invoice?.currentMileage !== undefined ? `Current Mileage: ${Number(invoice.currentMileage).toLocaleString('en-US')} km` : null,
    invoice?.diagnosisSummary ? `Diagnosis Summary: ${invoice.diagnosisSummary}` : null,
    `Completed Service Summary: ${invoice?.workPerformed || serviceSummary}`,
    invoice?.partsReplaced ? `Parts Replaced / Serviced: ${invoice.partsReplaced}` : null,
    invoice?.assignedTechnicianName ? `Assigned Technician: ${invoice.assignedTechnicianName}` : null,
    `Workshop: ${workshopName || invoice?.workshopName || 'Speed Auto Care Workshop'}`,
    invoice?.workshopPhone ? `Workshop Phone: ${invoice.workshopPhone}` : null,
    invoice?.workshopAddress ? `Workshop Address: ${invoice.workshopAddress}` : null,
    invoice?.paymentMethod ? `Payment Method: ${invoice.paymentMethod}` : null,
    invoice?.transactionRef ? `Reference / Transaction ID: ${invoice.transactionRef}` : null,
    ...(itemLinesText.length > 0 ? ['', 'Service & Parts Breakdown:', ...itemLinesText] : []),
    invoice ? `Subtotal: ${formatBdt(invoice.subtotal)}` : null,
    invoice ? `VAT / Tax: ${formatBdt(invoice.vatAmount)}` : null,
    invoice && Number(invoice.discount || 0) > 0 ? `Discount: -${formatBdt(invoice.discount)}` : null,
    `Total Invoice Amount: ${formattedTotal}`,
    invoice?.termsAndWarranty ? `Terms & Warranty: ${invoice.termsAndWarranty}` : null,
    '',
    `Thank you for trusting ${workshopName || invoice?.workshopName || 'Speed Auto Care'}!`,
  ]
    .filter((line) => line !== null)
    .join('\n');

  const attachments = pdfBuffer
    ? [
        {
          filename: `${invoiceNumber}.pdf`,
          content: pdfBuffer,
          contentType: 'application/pdf',
        },
      ]
    : [];

  const activeProvider = getActiveEmailProvider();
  const useGmail = activeProvider === 'gmail' || activeProvider === 'gmail-smtp' || isGmailAppsScriptConfigured();
  const fallbackProvider = useGmail
    ? (isGmailAppsScriptConfigured() ? 'gmail-apps-script' : 'gmail-smtp')
    : activeProvider;

  try {
    let info;
    if (customTestTransport) {
      info = await customTestTransport({
        from,
        to,
        subject,
        html,
        text,
        attachments,
        provider: 'gmail-smtp',
      });
    } else if (useGmail) {
      info = await sendViaGmail({ to, subject, html, text, attachments, from });
    } else {
      info = await sendEmail({ to, toName: safeName, subject, html, text });
    }

    const messageId = info?.messageId || info?.id || null;
    const usedProvider = info?.provider || fallbackProvider;
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Service Invoice',
      status: usedProvider === 'dev-local' ? 'Unknown' : 'Sent',
      provider: usedProvider,
      providerMessageId: messageId,
    });
    return { id: messageId, provider: usedProvider };
  } catch (err) {
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Service Invoice',
      status: 'Failed',
      provider: fallbackProvider,
      errorMessage: err.message,
    });
    throw err;
  }
}

/**
 * Sends an urgent service alert email to the vehicle owner when a technician issues an alert.
 */
async function sendUrgentAlertEmail({
  to,
  ownerName,
  vehicleDetails,
  bookingRef,
  title,
  message,
  recommendedAction,
  technicianName,
  workshopName = 'Speed Auto Care Workshop',
}) {
  const safeName = ownerName || 'Valued Customer';
  const safeTitle = title || 'Urgent Vehicle Service Alert';
  const subject = `Urgent Service Alert: ${safeTitle}${bookingRef ? ` (Booking #${bookingRef})` : ''}`;

  const bodyHtml = `
    <div style="display:inline-block;margin:0 0 14px;padding:5px 12px;border-radius:999px;background:rgba(220,38,38,0.16);border:1px solid rgba(239,68,68,0.55);color:#fca5a5;font-size:12px;font-weight:800;letter-spacing:0.6px;text-transform:uppercase;">
      Urgent Vehicle Alert
    </div>
    <h2 style="margin:0 0 12px;color:#ffffff;font-size:20px;">${escapeHtml(safeTitle)}</h2>
    <p style="margin:0 0 16px;color:#cbd5e1;font-size:15px;line-height:1.6;">
      Hello ${escapeHtml(safeName)},<br /><br />
      Our service team has issued an urgent alert regarding your vehicle currently under service. Please review the details below:
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 18px;background-color:#0f172a;border:1px solid rgba(239,68,68,0.45);border-radius:10px;">
      ${bookingRef ? `<tr><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;width:36%;">Booking ID</td><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#f2b84b;font-weight:700;font-size:13px;">#${escapeHtml(bookingRef)}</td></tr>` : ''}
      ${vehicleDetails ? `<tr><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Vehicle</td><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(vehicleDetails)}</td></tr>` : ''}
      <tr><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Issue Description</td><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#f8fafc;font-size:13px;line-height:1.5;">${escapeHtml(message)}</td></tr>
      <tr><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#94a3b8;font-size:13px;">Recommended Action</td><td style="padding:10px 14px;border-bottom:1px solid rgba(255,255,255,0.06);color:#fca5a5;font-weight:700;font-size:13px;line-height:1.5;">${escapeHtml(recommendedAction)}</td></tr>
      <tr><td style="padding:10px 14px;color:#94a3b8;font-size:13px;">Workshop / Technician</td><td style="padding:10px 14px;color:#ffffff;font-weight:600;font-size:13px;">${escapeHtml(technicianName ? `${technicianName} — ${workshopName}` : workshopName)}</td></tr>
    </table>
    <p style="margin:0;color:#cbd5e1;font-size:14px;line-height:1.6;">
      Please log in to your Speed Auto Care Owner Dashboard or reply via Direct Workshop Chat to confirm next steps with our technician.
    </p>
  `;

  const html = wrapBrandedTemplate({
    title: subject,
    preheader: `${safeTitle} — ${recommendedAction}`,
    bodyHtml,
  });

  const text = [
    `Hello ${safeName},`,
    '',
    'Our service team has issued an urgent alert regarding your vehicle:',
    `Alert Title: ${safeTitle}`,
    bookingRef ? `Booking ID: #${bookingRef}` : null,
    vehicleDetails ? `Vehicle: ${vehicleDetails}` : null,
    `Issue Description: ${message}`,
    `Recommended Action: ${recommendedAction}`,
    `Workshop / Technician: ${technicianName ? `${technicianName} — ${workshopName}` : workshopName}`,
    '',
    'Please check your Speed Auto Care Owner Dashboard or message our technician directly.',
  ]
    .filter((line) => line !== null)
    .join('\n');

  const activeProvider = getActiveEmailProvider();
  const useGmail = activeProvider === 'gmail' || activeProvider === 'gmail-smtp' || isGmailAppsScriptConfigured();
  const fallbackProvider = useGmail
    ? (isGmailAppsScriptConfigured() ? 'gmail-apps-script' : 'gmail-smtp')
    : activeProvider;

  try {
    let info;
    if (customTestTransport) {
      info = await customTestTransport({
        from: process.env.GMAIL_USER || 'Speed Auto Care <noreply@speedautocare.local>',
        to,
        subject,
        html,
        text,
        provider: 'gmail-smtp',
      });
    } else if (useGmail) {
      info = await sendViaGmail({ to, subject, html, text });
    } else {
      info = await sendEmail({ to, toName: safeName, subject, html, text });
    }

    const messageId = info?.messageId || info?.id || null;
    const usedProvider = info?.provider || fallbackProvider;
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Urgent Alert',
      status: usedProvider === 'dev-local' ? 'Unknown' : 'Sent',
      provider: usedProvider,
      providerMessageId: messageId,
    });
    return { id: messageId, provider: usedProvider };
  } catch (err) {
    await recordEmailLog({
      recipientEmail: to,
      emailType: 'Urgent Alert',
      status: 'Failed',
      provider: fallbackProvider,
      errorMessage: err.message,
    });
    throw err;
  }
}

module.exports = {
  sendEmail,
  sendVerificationOtpEmail,
  sendBookingAcceptedEmail,
  sendBookingConfirmationViaGmail,
  sendInvoiceEmailViaGmail,
  sendUrgentAlertEmail,
  sendTechnicianNewBookingEmail,
  setTestEmailTransport,
  isEmailProviderConfigured,
  isDevOtpMode,
  isConsoleOtpMode,
  isGmailOtpMode,
  isGmailConfigured,
  isGmailAppsScriptConfigured,
  isProductionEnv,
  getBrevoSender,
  sanitizeEmailError,
  recordEmailLog,
};
