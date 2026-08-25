import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { ReportService } from '@/services/report.service';
import { prisma } from '@/lib/prisma';
import { ReportViewer } from '@/components/admin/report-viewer';

export default async function AdminReportsPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const companyId = session.user.companyId;

  const [enrollments, deptStats, quizAttempts, certificates] = await Promise.all([
    prisma.courseEnrollment.findMany({
      where: { user: { companyId } },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, department: true } },
        course: { select: { title: true } },
      },
      orderBy: { assignedAt: 'desc' },
      take: 100,
    }),
    ReportService.getDepartmentComplianceStats(companyId),
    prisma.quizAttempt.findMany({
      where: { user: { companyId } },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        quiz: { select: { title: true, passPercentage: true } },
      },
      orderBy: { startedAt: 'desc' },
      take: 100,
    }),
    prisma.certificate.findMany({
      where: { companyId },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        course: { select: { title: true } },
      },
      orderBy: { issuedAt: 'desc' },
      take: 100,
    }),
  ]);

  return (
    <ReportViewer
      enrollments={enrollments}
      deptStats={deptStats}
      quizAttempts={quizAttempts}
      certificates={certificates}
    />
  );
}
