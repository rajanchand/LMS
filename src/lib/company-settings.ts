import { z } from 'zod';

export const companySettingsSchema = z.object({
  // Branding
  shortName: z.string().min(1).max(40).default('Rajanodes'),
  productName: z.string().min(1).max(80).default('Academy'),
  tagline: z.string().max(160).default('Learn. Comply. Grow.'),
  supportEmail: z.string().email().or(z.literal('')).default(''),
  logoUrl: z.string().max(500).optional().nullable(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#c8102e'),
  secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#0b1f3a'),
  accentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#0d9488'),

  // Learning rules
  defaultPassPercentage: z.number().int().min(1).max(100).default(70),
  defaultDueInDays: z.number().int().min(1).max(365).default(14),
  maxQuizAttempts: z.number().int().min(1).max(20).default(3),
  reminderDaysBeforeDue: z.number().int().min(1).max(30).default(3),
  certificateEnabledByDefault: z.boolean().default(true),

  // Access & security
  passwordMinLength: z.number().int().min(6).max(64).default(8),
  sessionDays: z.number().int().min(1).max(90).default(30),
  allowSelfEnrollment: z.boolean().default(false),
  requireCurrentPasswordToChange: z.boolean().default(true),
  showDemoLogins: z.boolean().default(false),

  // Feature flags (white-label modules)
  features: z
    .object({
      certificates: z.boolean().default(true),
      learningPaths: z.boolean().default(true),
      automations: z.boolean().default(true),
      compliance: z.boolean().default(true),
      reports: z.boolean().default(true),
      auditLogs: z.boolean().default(true),
      sms: z.boolean().default(false),
      bulkImport: z.boolean().default(true),
      quizzes: z.boolean().default(true),
    })
    .default({
      certificates: true,
      learningPaths: true,
      automations: true,
      compliance: true,
      reports: true,
      auditLogs: true,
      sms: false,
      bulkImport: true,
      quizzes: true,
    }),

  // Email
  email: z
    .object({
      provider: z.enum(['console', 'smtp']).default('console'),
      smtpHost: z.string().default(''),
      smtpPort: z.string().default('587'),
      smtpUser: z.string().default(''),
      smtpPassword: z.string().default(''),
      fromEmail: z.string().default(''),
      fromName: z.string().default(''),
    })
    .default({
      provider: 'console',
      smtpHost: '',
      smtpPort: '587',
      smtpUser: '',
      smtpPassword: '',
      fromEmail: '',
      fromName: '',
    }),

  // SMS
  sms: z
    .object({
      provider: z.enum(['none', 'sparrow', 'custom']).default('none'),
      apiKey: z.string().default(''),
      senderId: z.string().default(''),
      endpoint: z.string().default(''),
    })
    .default({
      provider: 'none',
      apiKey: '',
      senderId: '',
      endpoint: '',
    }),
});

export type CompanySettings = z.infer<typeof companySettingsSchema>;

export const DEFAULT_COMPANY_SETTINGS: CompanySettings = companySettingsSchema.parse({});

export function mergeCompanySettings(raw: unknown): CompanySettings {
  const base = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const parsed = companySettingsSchema.safeParse({
    ...DEFAULT_COMPANY_SETTINGS,
    ...base,
    features: {
      ...DEFAULT_COMPANY_SETTINGS.features,
      ...((base.features as object) || {}),
    },
    email: {
      ...DEFAULT_COMPANY_SETTINGS.email,
      ...((base.email as object) || {}),
    },
    sms: {
      ...DEFAULT_COMPANY_SETTINGS.sms,
      ...((base.sms as object) || {}),
    },
  });
  return parsed.success ? parsed.data : DEFAULT_COMPANY_SETTINGS;
}
