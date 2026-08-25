import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { prisma } from '@/lib/prisma';
import { CompanySettingsForm } from '@/components/admin/company-settings';

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const company = await prisma.company.findUnique({
    where: { id: session.user.companyId },
  });

  if (!company) redirect('/dashboard');

  return <CompanySettingsForm company={company} />;
}
