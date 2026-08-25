'use server';

import { auth } from '@/lib/auth';
import { canAssignTraining, canManageEmployee } from '@/lib/permissions';
import { EnrollmentService } from '@/services/enrollment.service';
import { AuditService } from '@/services/audit.service';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function enrollEmployeeAction(data: {
  userId: string;
  courseId: string;
  dueDate?: Date | null;
}) {
  const session = await auth();
  if (!session?.user || !canAssignTraining(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const [targetUser, course] = await Promise.all([
      prisma.user.findFirst({
        where: {
          id: data.userId,
          companyId: session.user.companyId,
          deletedAt: null,
        },
      }),
      prisma.course.findFirst({
        where: {
          id: data.courseId,
          companyId: session.user.companyId,
        },
      }),
    ]);

    if (!targetUser) {
      return { error: 'Employee not found in your company.' };
    }
    if (!course) {
      return { error: 'Course not found in your company.' };
    }

    if (
      !canManageEmployee(
        session.user,
        targetUser.id,
        targetUser.departmentId,
        targetUser.managerId,
      )
    ) {
      return { error: 'Unauthorized. You cannot assign training to this employee.' };
    }

    const enrollment = await EnrollmentService.enrollUser({
      userId: targetUser.id,
      courseId: course.id,
      assignedById: session.user.id,
      dueDate: data.dueDate,
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'COURSE_ASSIGNED',
      entityType: 'CourseEnrollment',
      entityId: enrollment.id,
      metadata: { userId: data.userId, courseId: data.courseId },
    });

    revalidatePath('/admin/employees');
    revalidatePath('/my-learning');
    return { success: true, enrollment };
  } catch (error: any) {
    return { error: error.message || 'Failed to assign course.' };
  }
}

export async function completeLessonAction(data: {
  lessonId: string;
  courseId: string;
  completed: boolean;
  watchProgress?: number;
}) {
  const session = await auth();
  if (!session?.user) {
    return { error: 'You must be logged in to update lesson progress.' };
  }

  try {
    const progress = await EnrollmentService.updateLessonProgress({
      userId: session.user.id,
      lessonId: data.lessonId,
      completed: data.completed,
      watchProgress: data.watchProgress,
    });

    revalidatePath(`/learn/${data.courseId}`);
    revalidatePath('/my-learning');
    revalidatePath('/dashboard');
    return { success: true, progress };
  } catch (error: any) {
    return { error: error.message || 'Failed to update lesson progress.' };
  }
}
