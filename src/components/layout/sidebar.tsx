'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Building2,
  BookOpen,
  Route,
  Award,
  Zap,
  BarChart3,
  ShieldCheck,
  History,
  LogOut,
  ChevronDown,
  ChevronRight,
  Sliders,
  Crown,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { isCompanyAdmin, isManager, isSuperAdmin, UserSession } from '@/lib/permissions';
import { logoutAction } from '@/actions/auth.actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { ShellBrand } from '@/components/layout/app-shell';

interface SidebarProps {
  user: UserSession;
  unreadCount?: number;
  brand: ShellBrand;
  className?: string;
  variant?: 'fixed' | 'drawer';
  onNavigate?: () => void;
}

function NavLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={() => onNavigate?.()}
      className={cn(
        'flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors',
        active
          ? 'bg-white/12 text-white'
          : 'text-white/65 hover:bg-white/6 hover:text-white',
      )}
    >
      <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-[#ff6b76]' : 'text-white/45')} />
      <span>{label}</span>
    </Link>
  );
}

export function Sidebar({
  user,
  brand,
  className,
  variant = 'fixed',
  onNavigate,
}: SidebarProps) {
  const pathname = usePathname();
  const isAdmin = isCompanyAdmin(user);
  const isMgr = isManager(user);
  const isMaster = isSuperAdmin(user);
  const features = brand.features;

  const isGovActive =
    pathname.startsWith('/admin/automations') ||
    pathname.startsWith('/admin/compliance') ||
    pathname.startsWith('/admin/reports') ||
    pathname.startsWith('/admin/audit-logs');
  const isSettingsActive =
    pathname.startsWith('/admin/settings') || pathname.startsWith('/admin/master');

  const [learningOpen, setLearningOpen] = useState(true);
  const [managementOpen, setManagementOpen] = useState(true);
  const [governanceOpen, setGovernanceOpen] = useState(isGovActive);
  const [settingsOpen, setSettingsOpen] = useState(isSettingsActive || isMaster);

  const Section = ({
    title,
    open,
    onToggle,
    children,
  }: {
    title: string;
    open: boolean;
    onToggle: () => void;
    children: React.ReactNode;
  }) => (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-2.5 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/40 hover:text-white/70"
      >
        <span>{title}</span>
        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
      </button>
      {open && <nav className="mt-0.5 space-y-0.5">{children}</nav>}
    </div>
  );

  return (
    <aside
      className={cn(
        'z-40 flex w-64 flex-col text-white select-none',
        variant === 'fixed' && 'fixed inset-y-0 left-0',
        className,
      )}
      style={{ background: brand.secondaryColor }}
    >
      <div className="border-b border-white/8 px-5 py-5">
        <Link href="/dashboard" onClick={() => onNavigate?.()} className="block">
          <div className="font-heading text-lg font-semibold tracking-tight text-white">
            {brand.shortName}
          </div>
          <p className="mt-0.5 text-[11px] font-medium tracking-wide text-white/45">
            {brand.productName}
          </p>
        </Link>
      </div>

      <Link
        href="/profile"
        onClick={() => onNavigate?.()}
        className="mx-3 mt-3 flex items-center gap-2.5 rounded-md px-2.5 py-2.5 transition-colors hover:bg-white/6"
      >
        <Avatar className="h-8 w-8 border border-white/15">
          <AvatarImage src={user.avatar || ''} alt={user.name} />
          <AvatarFallback className="bg-primary text-[11px] font-semibold text-white">
            {user.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-white">{user.name}</p>
          <p className="truncate text-[11px] text-white/45">
            {user.role.replaceAll('_', ' ')}
          </p>
        </div>
      </Link>

      <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto px-3 py-4">
        <Section title="Learning" open={learningOpen} onToggle={() => setLearningOpen(!learningOpen)}>
          <NavLink href="/dashboard" label="Overview" icon={LayoutDashboard} active={pathname === '/dashboard'} onNavigate={onNavigate} />
          <NavLink href="/my-learning" label="My courses" icon={BookOpen} active={pathname.startsWith('/my-learning') || pathname.startsWith('/learn')} onNavigate={onNavigate} />
          {features.learningPaths && (
            <NavLink href="/learning-paths" label="Learning paths" icon={Route} active={pathname === '/learning-paths'} onNavigate={onNavigate} />
          )}
          {features.certificates && (
            <NavLink href="/certificates" label="Certificates" icon={Award} active={pathname.startsWith('/certificates')} onNavigate={onNavigate} />
          )}
        </Section>

        {isMgr && (
          <Section title="Manage" open={managementOpen} onToggle={() => setManagementOpen(!managementOpen)}>
            <NavLink href="/admin/employees" label="Employees" icon={Users} active={pathname.startsWith('/admin/employees')} onNavigate={onNavigate} />
            {isAdmin && (
              <NavLink href="/admin/departments" label="Departments" icon={Building2} active={pathname.startsWith('/admin/departments')} onNavigate={onNavigate} />
            )}
            <NavLink href="/admin/courses" label="Courses" icon={BookOpen} active={pathname.startsWith('/admin/courses')} onNavigate={onNavigate} />
            {isAdmin && features.learningPaths && (
              <NavLink href="/admin/learning-paths" label="Paths (admin)" icon={Route} active={pathname.startsWith('/admin/learning-paths')} onNavigate={onNavigate} />
            )}
          </Section>
        )}

        {isAdmin && (
          <Section title="Governance" open={governanceOpen} onToggle={() => setGovernanceOpen(!governanceOpen)}>
            {features.automations && (
              <NavLink href="/admin/automations" label="Automations" icon={Zap} active={pathname.startsWith('/admin/automations')} onNavigate={onNavigate} />
            )}
            {features.compliance && (
              <NavLink href="/admin/compliance" label="Compliance" icon={ShieldCheck} active={pathname.startsWith('/admin/compliance')} onNavigate={onNavigate} />
            )}
            {features.reports && (
              <NavLink href="/admin/reports" label="Reports" icon={BarChart3} active={pathname.startsWith('/admin/reports')} onNavigate={onNavigate} />
            )}
            {features.auditLogs && (
              <NavLink href="/admin/audit-logs" label="Audit logs" icon={History} active={pathname.startsWith('/admin/audit-logs')} onNavigate={onNavigate} />
            )}
          </Section>
        )}

        {isAdmin && (
          <Section title="Settings" open={settingsOpen} onToggle={() => setSettingsOpen(!settingsOpen)}>
            {isMaster && (
              <NavLink
                href="/admin/master"
                label="Master Admin"
                icon={Crown}
                active={pathname.startsWith('/admin/master')}
                onNavigate={onNavigate}
              />
            )}
            <NavLink href="/admin/settings" label="Company" icon={Sliders} active={pathname === '/admin/settings'} onNavigate={onNavigate} />
          </Section>
        )}
      </div>

      <div className="border-t border-white/8 p-3">
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[13px] font-medium text-white/55 transition-colors hover:bg-white/6 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
