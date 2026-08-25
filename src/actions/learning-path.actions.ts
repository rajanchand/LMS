'use server';

import { auth } from '@/lib/auth';
import { canAssignTraining, canManageLearningPaths } from '@/lib/permissions';
import { LearningPathService } from '@/services/learning-path.service';
import { AuditService } from '@/services/audit.service';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function createLearningPathAction(data: {
  title: string;
  description?: string;
  thumbnail?: string;
  courseIds?: string[];
}) {
  const session = await auth();
  if (!session?.user || !canManageLearningPaths(session.user)) return { error: 'Unauthorized.' };

  try {
    const lp = await LearningPathService.createLearningPath({
      companyId: session.user.companyId,
      ...data,
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'LEARNING_PATH_CREATED',
      entityType: 'LearningPath',
      entityId: lp.id,
      metadata: { title: lp.title },
    });

    revalidatePath('/admin/learning-paths');
    return { success: true, learningPath: lp };
  } catch (error: any) {
    return { error: error.message || 'Failed to create learning path.' };
  }
}

export async function deleteLearningPathAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageLearningPaths(session.user)) return { error: 'Unauthorized.' };

  try {
    await LearningPathService.deleteLearningPath(id, session.user.companyId);
    revalidatePath('/admin/learning-paths');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete learning path.' };
  }
}

export async function enrollInLearningPathAction(learningPathId: string, userId?: string) {
  const session = await auth();
  if (!session?.user) return { error: 'Unauthorized.' };

  const targetUserId = userId || session.user.id;

  try {
    if (userId && userId !== session.user.id) {
      if (!canAssignTraining(session.user)) {
        return { error: 'Unauthorized.' };
      }

      const targetUser = await prisma.user.findFirst({
        where: {
          id: userId,
          companyId: session.user.companyId,
          deletedAt: null,
        },
      });
      if (!targetUser) {
        return { error: 'User not found in your company.' };
      }
    }

    const learningPath = await prisma.learningPath.findFirst({
      where: {
        id: learningPathId,
        companyId: session.user.companyId,
      },
    });
    if (!learningPath) {
      return { error: 'Learning path not found.' };
    }

    const enrollment = await LearningPathService.enrollUser({
      userId: targetUserId,
      learningPathId: learningPath.id,
    });

    revalidatePath('/my-learning');
    revalidatePath('/dashboard');
    return { success: true, enrollment };
  } catch (error: any) {
    return { error: error.message || 'Failed to enroll in learning path.' };
  }
}
