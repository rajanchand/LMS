import { prisma } from '@/lib/prisma';

export interface SendEmailOptions {
  companyId: string;
  to: string;
  templateKey?: string;
  subject?: string;
  body?: string;
  variables?: Record<string, string>;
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

    // In local development / console provider, log formatted email to stdout
    console.log('\n================== EMAIL SENT ==================');
    console.log(`To: ${options.to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${body}`);
    console.log('================================================\n');

    return { success: true, to: options.to, subject };
  }
}
