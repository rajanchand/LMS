import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { AutomationService } from '@/services/automation.service';
import { CourseService } from '@/services/course.service';
import { LearningPathService } from '@/services/learning-path.service';
import { DepartmentService } from '@/services/department.service';
import { AutomationHub } from '@/components/admin/automation-hub';

export default async function AdminAutomationsPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const companyId = session.user.companyId;

  const [automations, logs, coursesData, learningPaths, departments] = await Promise.all([
    AutomationService.getAutomations(companyId),
    AutomationService.getExecutionLogs(companyId, 30),
    CourseService.getCourses({ companyId, limit: 100 }),
    LearningPathService.getLearningPaths(companyId),
    DepartmentService.getDepartments(companyId),
  ]);

  return (
    <AutomationHub
      automations={automations}
      logs={logs}
      courses={coursesData.courses}
      learningPaths={learningPaths}
      departments={departments}
      companyId={companyId}
    />
  );
}
