import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { DepartmentService } from '@/services/department.service';
import { DepartmentManager } from '@/components/admin/department-manager';

export default async function AdminDepartmentsPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const [departments, locations] = await Promise.all([
    DepartmentService.getDepartments(session.user.companyId),
    DepartmentService.getLocations(session.user.companyId),
  ]);

  return (
    <DepartmentManager
      departments={departments}
      locations={locations}
      companyId={session.user.companyId}
    />
  );
}
