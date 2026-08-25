import React from 'react';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { UserService } from '@/services/user.service';
import { UserProfileManager } from '@/components/profile/user-profile-manager';

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user) redirect('/login');

  const user = await UserService.getUserById(session.user.id);
  if (!user) redirect('/login');

  return <UserProfileManager user={user} />;
}
