import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isSuperAdmin } from '@/lib/permissions';
import { CompanyService } from '@/services/company.service';
import { mergeCompanySettings } from '@/lib/company-settings';
import { MasterAdminPanel } from '@/components/admin/master-admin-panel';

export default async function MasterAdminPage() {
  const session = await auth();
  if (!session?.user || !isSuperAdmin(session.user)) {
    redirect('/dashboard');
  }

  const company = await CompanyService.getCompany(session.user.companyId);
  if (!company) redirect('/dashboard');

  const settings = mergeCompanySettings(company.settings);

  return (
    <MasterAdminPanel
      company={{
        id: company.id,
        name: company.name,
        slug: company.slug,
        logo: company.logo,
        address: company.address,
        timezone: company.timezone,
      }}
      settings={settings}
    />
  );
}
