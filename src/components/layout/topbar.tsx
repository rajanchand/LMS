'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  Search,
  Check,
  User,
  LogOut,
  CheckCheck,
  Menu,
} from 'lucide-react';
import { UserSession } from '@/lib/permissions';
import { logoutAction } from '@/actions/auth.actions';
import { markNotificationReadAction, markAllNotificationsReadAction } from '@/actions/notification.actions';
import { useMobileNav } from '@/components/layout/mobile-nav-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';

interface TopbarProps {
  user: UserSession;
  notifications?: Array<{
    id: string;
    type: string;
    title: string;
    message: string;
    read: boolean;
    createdAt: Date;
  }>;
  unreadCount?: number;
}

export function Topbar({ user, notifications = [], unreadCount = 0 }: TopbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [unread, setUnread] = useState(unreadCount);
  const [notifs, setNotifs] = useState(notifications);
  const { setOpen } = useMobileNav();
  const router = useRouter();

  const handleMarkRead = async (id: string) => {
    await markNotificationReadAction(id);
    setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((c) => Math.max(0, c - 1));
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsReadAction();
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    const isStaff =
      user.role === 'SUPER_ADMIN' ||
      user.role === 'COMPANY_ADMIN' ||
      user.role === 'MANAGER' ||
      user.role === 'TRAINER';
    if (isStaff) {
      router.push(`/admin/employees?search=${encodeURIComponent(q)}&page=1`);
    } else {
      router.push(`/my-learning?q=${encodeURIComponent(q)}`);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between gap-3 border-b border-[#d8dee8]/80 bg-[#f3f5f8]/90 px-4 backdrop-blur-md sm:px-6 md:px-8">
      <div className="flex min-w-0 max-w-lg flex-1 items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden h-9 w-9 shrink-0 text-[#0b1f3a]"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <form onSubmit={handleSearch} className="relative w-full min-w-0">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8a97a8]" />
          <Input
            id="global-search"
            placeholder="Search staff or courses…  ⌘K"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 rounded-md border-[#d8dee8] bg-white pl-9 text-sm shadow-none transition-shadow focus-visible:ring-primary/25"
          />
        </form>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <span className="hidden text-xs font-medium text-[#5b6b7c] sm:inline">
          {user.role.replaceAll('_', ' ')}
        </span>

        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 text-[#0b1f3a] hover:bg-white"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#c8102e]" />
                )}
              </Button>
            }
          />
          <PopoverContent
            className="w-[min(20rem,calc(100vw-1.5rem))] rounded-lg border-[#d8dee8] bg-white p-0 shadow-lg"
            align="end"
          >
            <div className="flex items-center justify-between border-b border-[#eef1f5] px-4 py-3">
              <span className="text-sm font-semibold text-[#152033]">Notifications</span>
              {unread > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 text-xs font-medium text-[#c8102e] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
            </div>
            <ScrollArea className="h-72">
              {notifs.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#8a97a8]">No notifications</p>
              ) : (
                <div className="divide-y divide-[#eef1f5]">
                  {notifs.map((n) => (
                    <div key={n.id} className={cnPad(!n.read)}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-[#152033]">{n.title}</p>
                          <p className="mt-0.5 line-clamp-2 text-xs text-[#5b6b7c]">{n.message}</p>
                        </div>
                        {!n.read && (
                          <button
                            type="button"
                            className="rounded p-1 text-[#8a97a8] hover:bg-[#eef1f5] hover:text-[#c8102e]"
                            onClick={() => handleMarkRead(n.id)}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button className="rounded-full outline-none ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#c8102e]/40">
                <Avatar className="h-8 w-8 border border-[#d8dee8]">
                  <AvatarImage src={user.avatar || ''} alt={user.name} />
                  <AvatarFallback className="bg-[#0b1f3a] text-[11px] font-semibold text-white">
                    {user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </button>
            }
          />
          <DropdownMenuContent className="w-52 rounded-lg border-[#d8dee8] bg-white p-1 shadow-lg" align="end">
            <DropdownMenuLabel className="px-2 py-1.5 font-normal">
              <p className="text-sm font-semibold text-[#152033]">{user.name}</p>
              <p className="text-xs text-[#5b6b7c]">{user.email}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="rounded-md text-sm">
              <Link href="/profile" className="flex w-full items-center gap-2">
                <User className="h-3.5 w-3.5" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="rounded-md text-sm text-red-700">
              <form action={logoutAction} className="w-full">
                <button type="submit" className="flex w-full items-center gap-2">
                  <LogOut className="h-3.5 w-3.5" /> Sign out
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

function cnPad(unread: boolean) {
  return `px-4 py-3 text-sm ${unread ? 'bg-[#c8102e]/04' : ''}`;
}
