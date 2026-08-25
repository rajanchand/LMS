import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { canManageCourses } from '@/lib/permissions';
import { CourseService } from '@/services/course.service';
import { CourseForm } from '@/components/admin/course-form';

export default async function NewCoursePage() {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) redirect('/dashboard');

  const categories = await CourseService.getCategories(session.user.companyId);

  return <CourseForm categories={categories} />;
}
