import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';
import { CompanyService } from '@/services/company.service';

export interface SendEmailOptions {
  companyId: string;
  to: string;
  templateKey?: string;
  subject?: string;
  body?: string;
  variables?: Record<string, string>;
}

function getProvider(): 'console' | 'smtp' {
  const raw = (process.env.EMAIL_PROVIDER || 'console').toLowerCase();
  return raw === 'smtp' ? 'smtp' : 'console';
}

export class EmailService {
  static renderTemplate(template: string, variables: Record<string, string>): string {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      result = result.replace(regex, value ?? '');
    }
    return result;
  }

  static async send(options: SendEmailOptions) {
    let subject = options.subject || 'Rajanodes LMS Notification';
    let body = options.body || '';

    if (options.templateKey) {
      const template = await prisma.emailTemplate.findUnique({
        where: {
          companyId_templateKey: {
            companyId: options.companyId,
            templateKey: options.templateKey,
          },
        },
      });

      if (template) {
        subject = this.renderTemplate(template.subject, options.variables || {});
        body = this.renderTemplate(template.body, options.variables || {});
      }
    } else if (options.variables) {
      subject = this.renderTemplate(subject, options.variables);
      body = this.renderTemplate(body, options.variables);
    }

    const companySettings = await CompanyService.getSettings(options.companyId);
    const fromName =
      companySettings.email.fromName ||
      process.env.EMAIL_FROM_NAME ||
      companySettings.shortName ||
      'LMS';
    const fromEmail =
      companySettings.email.fromEmail ||
      process.env.EMAIL_FROM_ADDRESS ||
      'noreply@localhost';
    const from = process.env.EMAIL_FROM || `${fromName} <${fromEmail}>`;

    const provider = getProvider();

    if (provider === 'console') {
      console.log('\n================== EMAIL (console) ==================');
      console.log(`To: ${options.to}`);
      console.log(`From: ${from}`);
      console.log(`Subject: ${subject}`);
      console.log(`Body:\n${body}`);
      console.log('=====================================================\n');
      return { success: true, to: options.to, subject, provider: 'console' as const };
    }

    const host = companySettings.email.smtpHost || process.env.SMTP_HOST;
    const port = Number(companySettings.email.smtpPort || process.env.SMTP_PORT || 587);
    const user = companySettings.email.smtpUser || process.env.SMTP_USER;
    const pass = companySettings.email.smtpPassword || process.env.SMTP_PASSWORD;

    if (!host || !user || !pass) {
      console.error('[email] SMTP selected but host/user/password missing');
      return { success: false, error: 'SMTP is not configured.' };
    }

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from,
      to: options.to,
      subject,
      text: body,
      html: body.replace(/\n/g, '<br/>'),
    });

    return { success: true, to: options.to, subject, provider: 'smtp' as const };
  }
}
