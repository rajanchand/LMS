'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import { isSuperAdmin, canManageSettings } from '@/lib/permissions';
import { CompanyService } from '@/services/company.service';
import { AuditService } from '@/services/audit.service';
import {
  companySettingsSchema,
  mergeCompanySettings,
  type CompanySettings,
} from '@/lib/company-settings';
import { z } from 'zod';

const profileSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase letters, numbers, hyphens'),
  address: z.string().max(300).optional().nullable(),
  timezone: z.string().min(2).max(80),
  logo: z.string().max(500).optional().nullable(),
});

async function requireMasterAdmin() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user)) {
    return null;
  }
  return session;
}

async function requireSettingsAdmin() {
  const session = await auth();
  if (!session?.user || !canManageSettings(session.user)) {
    return null;
  }
  return session;
}

export async function saveCompanyProfileAction(data: z.infer<typeof profileSchema>) {
  const session = await requireMasterAdmin();
  if (!session) return { error: 'Unauthorized. Master Admin only.' };

  const parsed = profileSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid profile data.' };
  }

  try {
    await CompanyService.updateProfile(session.user.companyId, parsed.data);
    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'COMPANY_PROFILE_UPDATED',
      entityType: 'Company',
      entityId: session.user.companyId,
      metadata: { name: parsed.data.name, slug: parsed.data.slug },
    });
    revalidatePath('/admin/master');
    revalidatePath('/admin/settings');
    revalidatePath('/dashboard');
    revalidatePath('/');
    return { success: true };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save company profile.';
    return { error: message };
  }
}

export async function saveMasterSettingsAction(raw: unknown) {
  const session = await requireMasterAdmin();
  if (!session) return { error: 'Unauthorized. Master Admin only.' };

  const parsed = companySettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid settings.' };
  }

  try {
    await CompanyService.updateSettings(session.user.companyId, parsed.data);
    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'MASTER_SETTINGS_UPDATED',
      entityType: 'Company',
      entityId: session.user.companyId,
      metadata: {
        productName: parsed.data.productName,
        primaryColor: parsed.data.primaryColor,
        features: parsed.data.features,
      },
    });
    revalidatePath('/admin/master');
    revalidatePath('/admin/settings');
    revalidatePath('/dashboard');
    revalidatePath('/login');
    revalidatePath('/');
    return { success: true, settings: parsed.data };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save settings.';
    return { error: message };
  }
}

/** Company admins can update a subset (learning + email), not brand colors / feature flags */
export async function saveOperationalSettingsAction(patch: Partial<CompanySettings>) {
  const session = await requireSettingsAdmin();
  if (!session) return { error: 'Unauthorized.' };

  // Non–super-admins cannot change branding colors or feature flags
  if (!isSuperAdmin(session.user)) {
    const { features: _f, primaryColor: _p, secondaryColor: _s, accentColor: _a, ...safe } =
      patch;
    patch = safe;
  }

  try {
    const settings = await CompanyService.patchSettings(session.user.companyId, patch);
    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'COMPANY_SETTINGS_UPDATED',
      entityType: 'Company',
      entityId: session.user.companyId,
    });
    revalidatePath('/admin/settings');
    revalidatePath('/admin/master');
    return { success: true, settings: mergeCompanySettings(settings.settings) };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to save settings.';
    return { error: message };
  }
}
