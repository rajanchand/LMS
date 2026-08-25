import { cache } from 'react';
import { auth } from '@/lib/auth';
import { CompanyService } from '@/services/company.service';
import {
  DEFAULT_COMPANY_SETTINGS,
  type CompanySettings,
} from '@/lib/company-settings';

export type BrandContext = {
  companyName: string;
  shortName: string;
  productName: string;
  tagline: string;
  settings: CompanySettings;
};

export const getBrandContext = cache(async (): Promise<BrandContext> => {
  const fallback: BrandContext = {
    companyName: 'Rajanodes Technologies',
    shortName: DEFAULT_COMPANY_SETTINGS.shortName,
    productName: DEFAULT_COMPANY_SETTINGS.productName,
    tagline: DEFAULT_COMPANY_SETTINGS.tagline,
    settings: DEFAULT_COMPANY_SETTINGS,
  };

  try {
    const session = await auth();
    if (!session?.user?.companyId) return fallback;

    const company = await CompanyService.getCompany(session.user.companyId);
    if (!company) return fallback;

    const settings = await CompanyService.getSettings(session.user.companyId);
    return {
      companyName: company.name,
      shortName: settings.shortName,
      productName: settings.productName,
      tagline: settings.tagline,
      settings,
    };
  } catch {
    return fallback;
  }
});
