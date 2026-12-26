'use strict';
/** Email sender: Resend (RESEND_API_KEY) -> SMTP_* -> dev console. Never logs links in production. */
function createMailer(config) {
  const outbox = []; // test/dev inspection
  async function send({ to, subject, text, html }) {
    outbox.push({ to, subject, text, at: Date.now() });
    if (outbox.length > 200) outbox.shift();
    try {
      if (config.resendKey) {
        const r = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + config.resendKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ from: config.emailFrom, to: [to], subject, text, html }),
        });
        if (!r.ok) throw new Error('resend ' + r.status);
        return true;
      }
      if (config.smtp.host) {
        const nodemailer = require('nodemailer');
        const t = nodemailer.createTransport({
          host: config.smtp.host, port: config.smtp.port, secure: config.smtp.port === 465,
          auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
        });
        await t.sendMail({ from: config.emailFrom, to, subject, text, html });
        return true;
      }
      if (!config.isProd) { console.log(`\n[deal-room:dev-email] to=${to}\n  subject: ${subject}\n  ${text}\n`); return true; }
      console.warn('[deal-room] email not sent: no RESEND_API_KEY or SMTP_* configured');
      return false;
    } catch (e) {
      console.error('[deal-room] email failed:', e.message);
      return false;
    }
  }
  return { send, outbox };
}
module.exports = { createMailer };
