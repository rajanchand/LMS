'use server';

import { auth } from '@/lib/auth';
import { canManageCourses } from '@/lib/permissions';
import { CourseService, CreateCourseInput } from '@/services/course.service';
import { AuditService } from '@/services/audit.service';
import { revalidatePath } from 'next/cache';
import { CourseStatus, Difficulty, LessonType } from '@/generated/prisma/enums';

export async function createCourseAction(data: {
  title: string;
  description?: string;
  thumbnail?: string;
  categoryId?: string;
  instructorId?: string;
  estimatedDuration?: number;
  difficulty?: Difficulty;
  mandatory?: boolean;
  certificateEnabled?: boolean;
  passPercentage?: number;
  dueInDays?: number;
  status?: CourseStatus;
}) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const course = await CourseService.createCourse({
      companyId: session.user.companyId,
      instructorId: data.instructorId || session.user.id,
      ...data,
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'COURSE_CREATED',
      entityType: 'Course',
      entityId: course.id,
      metadata: { title: course.title, status: course.status },
    });

    revalidatePath('/admin/courses');
    return { success: true, course };
  } catch (error: any) {
    return { error: error.message || 'Failed to create course.' };
  }
}

export async function updateCourseAction(id: string, data: Partial<CreateCourseInput>) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const course = await CourseService.updateCourse(id, session.user.companyId, data);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'COURSE_UPDATED',
      entityType: 'Course',
      entityId: id,
      metadata: { title: course.title },
    });

    revalidatePath(`/admin/courses/${id}/edit`);
    revalidatePath('/admin/courses');
    revalidatePath(`/courses/${id}`);
    return { success: true, course };
  } catch (error: any) {
    return { error: error.message || 'Failed to update course.' };
  }
}

export async function deleteCourseAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    await CourseService.deleteCourse(id, session.user.companyId);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'COURSE_DELETED',
      entityType: 'Course',
      entityId: id,
    });

    revalidatePath('/admin/courses');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete course.' };
  }
}

// Module & Lesson Actions
export async function addModuleAction(data: { courseId: string; title: string; description?: string }) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    const module = await CourseService.addModule(data);
    revalidatePath(`/admin/courses/${data.courseId}/edit`);
    return { success: true, module };
  } catch (error: any) {
    return { error: error.message || 'Failed to add module.' };
  }
}

export async function deleteModuleAction(id: string, courseId: string) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    await CourseService.deleteModule(id);
    revalidatePath(`/admin/courses/${courseId}/edit`);
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete module.' };
  }
}

export async function addLessonAction(data: {
  moduleId: string;
  courseId: string;
  title: string;
  type: LessonType;
  content?: any;
  duration?: number;
}) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    const lesson = await CourseService.addLesson({
      moduleId: data.moduleId,
      title: data.title,
      type: data.type,
      content: data.content,
      duration: data.duration,
    });

    revalidatePath(`/admin/courses/${data.courseId}/edit`);
    return { success: true, lesson };
  } catch (error: any) {
    return { error: error.message || 'Failed to add lesson.' };
  }
}

export async function deleteLessonAction(id: string, courseId: string) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    await CourseService.deleteLesson(id);
    revalidatePath(`/admin/courses/${courseId}/edit`);
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete lesson.' };
  }
}
