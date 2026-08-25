import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isManager } from '@/lib/permissions';
import { UserService } from '@/services/user.service';
import { DepartmentService } from '@/services/department.service';
import { EmployeeManager } from '@/components/admin/employee-manager';
import { EmploymentStatus } from '@/generated/prisma/enums';

const PAGE_SIZE = 50;

export default async function AdminEmployeesPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    search?: string;
    departmentId?: string;
    status?: string;
  }>;
}) {
  const session = await auth();
  if (!session?.user || !isManager(session.user)) redirect('/dashboard');

  const { page, search, departmentId, status } = await searchParams;
  const currentPage = Math.max(1, Number(page) || 1);

  const effectiveDeptId =
    departmentId ||
    (session.user.role === 'MANAGER' && session.user.departmentId
      ? session.user.departmentId
      : undefined);

  const employmentStatus =
    status && status !== 'ALL' && Object.values(EmploymentStatus).includes(status as EmploymentStatus)
      ? (status as EmploymentStatus)
      : undefined;

  const [usersData, departments, locations, managers] = await Promise.all([
    UserService.getUsers({
      companyId: session.user.companyId,
      page: currentPage,
      limit: PAGE_SIZE,
      search,
      departmentId: effectiveDeptId,
      employmentStatus,
    }),
    DepartmentService.getDepartments(session.user.companyId),
    DepartmentService.getLocations(session.user.companyId),
    UserService.getManagers(session.user.companyId),
  ]);

  return (
    <EmployeeManager
      initialEmployees={usersData.users}
      departments={departments}
      locations={locations}
      managers={managers}
      totalEmployees={usersData.total}
      totalPages={usersData.totalPages}
      currentPage={currentPage}
      pageSize={PAGE_SIZE}
    />
  );
}
