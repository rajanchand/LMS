import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { canManageCourses } from '@/lib/permissions';
import { CourseService } from '@/services/course.service';
import { CourseBuilder } from '@/components/admin/course-builder';

export default async function EditCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) redirect('/dashboard');

  const { id } = await params;
  const [course, categories] = await Promise.all([
    CourseService.getCourseById(id, session.user.companyId),
    CourseService.getCategories(session.user.companyId),
  ]);

  if (!course) notFound();

  return <CourseBuilder course={course} categories={categories} />;
}
