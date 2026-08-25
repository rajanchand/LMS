'use client';

import React from 'react';
import { Sidebar } from '@/components/layout/sidebar';
import { Topbar } from '@/components/layout/topbar';
import { MobileNavProvider, useMobileNav } from '@/components/layout/mobile-nav-context';
import { UserSession } from '@/lib/permissions';
import type { CompanySettings } from '@/lib/company-settings';
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from '@/components/ui/sheet';

export type ShellBrand = {
  shortName: string;
  productName: string;
  companyName: string;
  features: CompanySettings['features'];
  secondaryColor: string;
};

interface AppShellProps {
  user: UserSession;
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: Date;
  }>;
  unreadCount: number;
  brand: ShellBrand;
  children: React.ReactNode;
}

function AppShellInner({
  user,
  notifications,
  unreadCount,
  brand,
  children,
}: AppShellProps) {
  const { open, setOpen } = useMobileNav();

  return (
    <div className="app-canvas flex min-h-screen text-foreground font-sans">
      <Sidebar
        user={user}
        unreadCount={unreadCount}
        brand={brand}
        className="hidden md:flex"
      />

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-66 max-w-[85vw] gap-0 border-0 p-0"
          style={{ background: brand.secondaryColor }}
        >
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar
            user={user}
            unreadCount={unreadCount}
            brand={brand}
            variant="drawer"
            onNavigate={() => setOpen(false)}
            className="relative inset-auto h-full w-full shadow-none"
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col pl-0 md:pl-64">
        <Topbar
          user={user}
          notifications={notifications}
          unreadCount={unreadCount}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 md:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AppShell(props: AppShellProps) {
  return (
    <MobileNavProvider>
      <AppShellInner {...props} />
    </MobileNavProvider>
  );
}
