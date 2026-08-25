import React from 'react';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { auth } from '@/lib/auth';
import { isCompanyAdmin, isManager } from '@/lib/permissions';
import { UserService } from '@/services/user.service';
import { CourseService } from '@/services/course.service';
import { DepartmentService } from '@/services/department.service';
import { EmployeeProfileManager } from '@/components/admin/employee-profile-manager';
import { ChevronLeft } from 'lucide-react';

export default async function AdminEmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user || !isManager(session.user)) redirect('/dashboard');

  const { id } = await params;

  const [user, allCoursesData, departments, managers] = await Promise.all([
    UserService.getUserById(id, session.user.companyId),
    CourseService.getCourses({ companyId: session.user.companyId, limit: 200 }),
    DepartmentService.getDepartments(session.user.companyId),
    UserService.getManagers(session.user.companyId),
  ]);

  if (!user) notFound();

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Back Link */}
      <Link
        href="/admin/employees"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#c8102e] transition-colors"
      >
        <ChevronLeft className="h-4 w-4" /> Back to Employee Directory
      </Link>

      <EmployeeProfileManager
        user={user}
        departments={departments}
        courses={allCoursesData.courses}
        managers={managers}
      />
    </div>
  );
}
