import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let mailer = null;
function getMailer() {
  if (!env.smtp.host || !env.smtp.recipient || (env.smtp.user && !env.smtp.pass)) return null;
  if (!mailer) {
    mailer = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined
    });
  }
  return mailer;
}

export async function saveConsultation(payload, meta = {}) {
  const referenceId = `PFX-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const record = {
    referenceId,
    submittedAt: new Date().toISOString(),
    ...payload,
    meta: {
      userAgent: String(meta.userAgent || '').slice(0, 180)
    }
  };

  // Persist to local JSONL file (gitignored); replace with PostgreSQL/CRM in production
  const dir = path.dirname(env.submissionsFile);
  await fs.mkdir(dir, { recursive: true });
  await fs.appendFile(env.submissionsFile, `${JSON.stringify(record)}\n`, { encoding: 'utf8', mode: 0o600 });

  let emailDispatched = false;
  const transport = getMailer();
  if (transport) {
    try {
      await transport.sendMail({
        from: env.smtp.from,
        to: env.smtp.recipient,
        subject: `[Profnix Global Consultation] ${record.topic} (${referenceId})`,
        replyTo: { name: record.fullName, address: record.email },
        text: [
          `Reference ID: ${referenceId}`,
          `Submitted At: ${record.submittedAt}`,
          `Name: ${record.fullName}`,
          `Email: ${record.email}`,
          `Phone: ${record.phone || 'Not provided'}`,
          `Company: ${record.company || 'Not provided'}`,
          `Topic: ${record.topic}`,
          `Preferred Contact Window: ${record.preferredTime || 'Any business hours'}`,
          `Message:\n${record.message}`
        ].join('\n')
      });
      emailDispatched = true;
    } catch (err) {
      logger.warn('Consultation saved, but SMTP notification failed', { referenceId, error: err.message });
    }
  }

  return {
    referenceId,
    submittedAt: record.submittedAt,
    emailDispatched
  };
}
