const fs = require('node:fs/promises');
const path = require('node:path');
const nodemailer = require('nodemailer');
const { HttpError } = require('./errors');

function outboxPath() {
  return process.env.OUTBOX_PATH || path.join(__dirname, '..', 'data', 'outbox.jsonl');
}

function smtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_FROM);
}

async function deliverContact({ to, replyTo, username, name, message }) {
  const entry = {
    at: new Date().toISOString(),
    to,
    replyTo,
    username,
    name,
    message,
  };
  const file = outboxPath();
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.appendFile(file, `${JSON.stringify(entry)}\n`);

  if (!smtpConfigured()) return { queued: true, delivered: false };

  try {
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' }
        : undefined,
    });
    await transport.sendMail({
      from: process.env.SMTP_FROM,
      to,
      replyTo,
      subject: `CodeFolio message for @${username}`,
      text: `${name} <${replyTo}> wrote via the public portfolio:\n\n${message}`,
    });
    return { queued: true, delivered: true };
  } catch (err) {
    console.error('SMTP delivery failed:', err.message);
    throw new HttpError(502, 'The message was saved on the server, but email delivery failed.');
  }
}

module.exports = { deliverContact, smtpConfigured };
