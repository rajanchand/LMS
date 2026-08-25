import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { AppShell } from '@/components/layout/app-shell';
import { NotificationService } from '@/services/notification.service';
import { getBrandContext } from '@/lib/brand';
import { Toaster } from '@/components/ui/sonner';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const [notifications, unreadCount, brand] = await Promise.all([
    NotificationService.getUserNotifications(session.user.id, 10),
    NotificationService.getUnreadCount(session.user.id),
    getBrandContext(),
  ]);

  return (
    <>
      <AppShell
        user={session.user}
        notifications={notifications}
        unreadCount={unreadCount}
        brand={{
          shortName: brand.shortName,
          productName: brand.productName,
          companyName: brand.companyName,
          features: brand.settings.features,
          secondaryColor: brand.settings.secondaryColor,
        }}
      >
        {children}
      </AppShell>
      <Toaster position="top-right" richColors />
    </>
  );
}
