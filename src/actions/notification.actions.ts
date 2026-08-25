'use server';

import { auth } from '@/lib/auth';
import { NotificationService } from '@/services/notification.service';
import { revalidatePath } from 'next/cache';

export async function markNotificationReadAction(notificationId: string) {
  const session = await auth();
  if (!session?.user) return { error: 'Unauthorized.' };

  try {
    await NotificationService.markAsRead(notificationId, session.user.id);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to mark notification read.' };
  }
}

export async function markAllNotificationsReadAction() {
  const session = await auth();
  if (!session?.user) return { error: 'Unauthorized.' };

  try {
    await NotificationService.markAllAsRead(session.user.id);
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to mark all notifications read.' };
  }
}
