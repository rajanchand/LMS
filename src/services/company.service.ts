import { prisma } from '@/lib/prisma';
import {
  mergeCompanySettings,
  type CompanySettings,
} from '@/lib/company-settings';

export class CompanyService {
  static async getCompany(companyId: string) {
    return prisma.company.findUnique({ where: { id: companyId } });
  }

  static async getSettings(companyId: string): Promise<CompanySettings> {
    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { settings: true },
    });
    return mergeCompanySettings(company?.settings);
  }

  static async updateProfile(
    companyId: string,
    data: {
      name?: string;
      slug?: string;
      logo?: string | null;
      address?: string | null;
      timezone?: string;
    },
  ) {
    return prisma.company.update({
      where: { id: companyId },
      data: {
        ...(data.name !== undefined ? { name: data.name.trim() } : {}),
        ...(data.slug !== undefined ? { slug: data.slug.trim().toLowerCase() } : {}),
        ...(data.logo !== undefined ? { logo: data.logo } : {}),
        ...(data.address !== undefined ? { address: data.address } : {}),
        ...(data.timezone !== undefined ? { timezone: data.timezone } : {}),
      },
    });
  }

  static async updateSettings(
    companyId: string,
    settings: CompanySettings,
  ) {
    return prisma.company.update({
      where: { id: companyId },
      data: { settings },
    });
  }

  static async patchSettings(
    companyId: string,
    patch: Partial<CompanySettings>,
  ) {
    const current = await this.getSettings(companyId);
    const next = mergeCompanySettings({
      ...current,
      ...patch,
      features: { ...current.features, ...(patch.features || {}) },
      email: { ...current.email, ...(patch.email || {}) },
      sms: { ...current.sms, ...(patch.sms || {}) },
    });
    return this.updateSettings(companyId, next);
  }
}
