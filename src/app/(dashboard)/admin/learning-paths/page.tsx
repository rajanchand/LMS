import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { isCompanyAdmin } from '@/lib/permissions';
import { LearningPathService } from '@/services/learning-path.service';
import { CourseService } from '@/services/course.service';
import { LearningPathManager } from '@/components/admin/learning-path-manager';

export default async function AdminLearningPathsPage() {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) redirect('/dashboard');

  const [learningPaths, coursesData] = await Promise.all([
    LearningPathService.getLearningPaths(session.user.companyId),
    CourseService.getCourses({ companyId: session.user.companyId, limit: 100 }),
  ]);

  return (
    <LearningPathManager
      learningPaths={learningPaths}
      courses={coursesData.courses}
      companyId={session.user.companyId}
    />
  );
}
