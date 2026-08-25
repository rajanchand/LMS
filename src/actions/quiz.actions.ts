'use server';

import { auth } from '@/lib/auth';
import { canManageCourses } from '@/lib/permissions';
import { QuizService, CreateQuizInput, CreateQuestionInput, SubmitQuizAttemptInput } from '@/services/quiz.service';
import { AuditService } from '@/services/audit.service';
import { revalidatePath } from 'next/cache';

export async function createQuizAction(data: CreateQuizInput) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    const quiz = await QuizService.createQuiz(data);
    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'QUIZ_CREATED',
      entityType: 'Quiz',
      entityId: quiz.id,
      metadata: { title: quiz.title, courseId: quiz.courseId },
    });

    revalidatePath(`/admin/courses/${data.courseId}/edit`);
    return { success: true, quiz };
  } catch (error: any) {
    return { error: error.message || 'Failed to create quiz.' };
  }
}

export async function addQuestionAction(data: CreateQuestionInput & { courseId?: string }) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    const question = await QuizService.addQuestion(data);
    if (data.courseId) {
      revalidatePath(`/admin/courses/${data.courseId}/edit`);
    }
    return { success: true, question };
  } catch (error: any) {
    return { error: error.message || 'Failed to add question.' };
  }
}

export async function deleteQuestionAction(id: string, courseId?: string) {
  const session = await auth();
  if (!session?.user || !canManageCourses(session.user)) return { error: 'Unauthorized.' };

  try {
    await QuizService.deleteQuestion(id);
    if (courseId) {
      revalidatePath(`/admin/courses/${courseId}/edit`);
    }
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete question.' };
  }
}

export async function submitQuizAction(data: Omit<SubmitQuizAttemptInput, 'userId'>) {
  const session = await auth();
  if (!session?.user) return { error: 'You must be logged in to submit a quiz.' };

  try {
    const result = await QuizService.submitQuiz({
      userId: session.user.id,
      ...data,
    });

    revalidatePath(`/quiz/${data.quizId}`);
    revalidatePath('/my-learning');
    revalidatePath('/certificates');
    return { success: true, ...result };
  } catch (error: any) {
    return { error: error.message || 'Failed to submit quiz attempt.' };
  }
}
