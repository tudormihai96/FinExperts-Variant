'use strict';

const nodemailer = require('nodemailer');
const { logger } = require('./logger');

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    logger.warn('SMTP not fully configured (SMTP_HOST/SMTP_USER/SMTP_PASS missing). Emails will be skipped.');
    return null;
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465, // true for 465 (SSL), false for 587 (STARTTLS)
    auth: { user, pass },
    tls: { rejectUnauthorized: false }, // Hostico shared hosting often has self-signed certs
    connectionTimeout: 10000,
    greetingTimeout: 10000,
  });

  return cachedTransporter;
}

function getFrom() {
  return process.env.SMTP_FROM || 'FinExperts <office@finexperts.ro>';
}

async function sendMail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    logger.warn({ to, subject }, '[mailer] SMTP not configured — email skipped');
    return { skipped: true };
  }
  try {
    const info = await t.sendMail({
      from: getFrom(),
      to,
      subject,
      html,
      text: text || (html ? html.replace(/<[^>]+>/g, '') : ''),
    });
    logger.info({ to, subject, messageId: info.messageId }, '[mailer] sent');
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    logger.error({ err, to, subject }, '[mailer] FAILED');
    return { sent: false, error: err.message || String(err) };
  }
}

function passwordResetEmail({ name, resetUrl }) {
  const safeName = (name || 'utilizator').replace(/</g, '&lt;');
  const safeUrl = String(resetUrl).replace(/"/g, '&quot;');
  const html = `
<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>Resetare parolă FinExperts</title></head>
<body style="margin:0;padding:0;background:#F5F7FA;font-family:'Helvetica Neue',Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#F5F7FA;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" cellpadding="0" cellspacing="0" width="560" style="background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E2E8F0;">
        <tr><td style="padding:32px 40px 16px;background:#0B2E2E;color:#fff;">
          <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C49A20;font-weight:700;margin-bottom:6px;">FinExperts — Brokerul Tău</div>
          <div style="font-size:22px;font-weight:700;">Resetează parola</div>
        </td></tr>
        <tr><td style="padding:32px 40px;color:#0B2E2E;">
          <p style="margin:0 0 16px;font-size:15px;">Salut <strong>${safeName}</strong>,</p>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
            Am primit o solicitare de resetare a parolei pentru contul tău FinExperts. Apasă butonul de mai jos pentru a seta o parolă nouă. Linkul este valabil <strong>15 minute</strong>.
          </p>
          <p style="text-align:center;margin:28px 0;">
            <a href="${safeUrl}" style="display:inline-block;background:#C49A20;color:#fff;text-decoration:none;font-weight:700;padding:14px 32px;border-radius:10px;font-size:14px;letter-spacing:0.3px;">Setează parola nouă</a>
          </p>
          <p style="margin:0 0 8px;font-size:12px;color:#64748B;">Sau copiază linkul în browser:</p>
          <p style="margin:0 0 24px;font-size:12px;word-break:break-all;color:#0B2E2E;">${safeUrl}</p>
          <p style="margin:0;font-size:12px;color:#94A3B8;line-height:1.5;">
            Dacă nu ai solicitat tu această resetare, ignoră acest email — parola ta rămâne neschimbată.
          </p>
        </td></tr>
        <tr><td style="padding:18px 40px;background:#F8FAFC;border-top:1px solid #E2E8F0;font-size:11px;color:#94A3B8;text-align:center;">
          © FinExperts · Broker de credit autorizat · office@finexperts.ro
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  return { subject: 'Resetare parolă FinExperts', html };
}

module.exports = { sendMail, passwordResetEmail };
