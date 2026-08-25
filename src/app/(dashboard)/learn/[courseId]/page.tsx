import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { CourseService } from '@/services/course.service';
import { EnrollmentService } from '@/services/enrollment.service';
import { CoursePlayer } from '@/components/learning/course-player';
import { prisma } from '@/lib/prisma';

export default async function CourseLearnPage({
  params,
}: {
  params: Promise<{ courseId: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const { courseId } = await params;

  // Fetch course details
  const course = await CourseService.getCourseById(courseId);
  if (!course) notFound();

  // Fetch or create user enrollment
  let enrollment = await EnrollmentService.getEnrollment(session.user.id, courseId);
  if (!enrollment) {
    await EnrollmentService.enrollUser({
      userId: session.user.id,
      courseId,
    });
    enrollment = await EnrollmentService.getEnrollment(session.user.id, courseId);
  }

  // Fetch all lesson progress records for this user in this course
  const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const progressRecords = await prisma.lessonProgress.findMany({
    where: {
      userId: session.user.id,
      lessonId: { in: allLessonIds },
    },
  });

  const progressMap: Record<string, { completed: boolean; watchProgress: number }> = {};
  for (const rec of progressRecords) {
    progressMap[rec.lessonId] = {
      completed: rec.completed,
      watchProgress: rec.watchProgress,
    };
  }

  // Check if certificate earned
  const certificate = await prisma.certificate.findFirst({
    where: {
      userId: session.user.id,
      courseId,
      revokedAt: null,
    },
  });

  return (
    <CoursePlayer
      course={course}
      enrollment={enrollment!}
      initialProgressMap={progressMap}
      certificate={certificate}
      userId={session.user.id}
    />
  );
}
