import { prisma } from '@/lib/prisma';
import { mergeCompanySettings } from '@/lib/company-settings';

/** Public branding for login / unauthenticated pages (first/primary company). */
export async function getPublicBrand() {
  const company = await prisma.company.findFirst({
    orderBy: { createdAt: 'asc' },
    select: { name: true, logo: true, settings: true },
  });

  const settings = mergeCompanySettings(company?.settings);
  return {
    companyName: company?.name || 'Rajanodes Technologies',
    logo: company?.logo || null,
    settings,
  };
}
