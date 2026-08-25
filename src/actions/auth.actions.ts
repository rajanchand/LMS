'use server';

import { signIn, signOut, auth } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { AuthError } from 'next-auth';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;
  const redirectTo = (formData.get('redirectTo') as string) || '/dashboard';

  if (!email || !password) {
    return { error: 'Please enter both email and password.' };
  }

  try {
    await signIn('credentials', {
      email,
      password,
      redirectTo,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'Invalid email or password.' };
        default:
          return { error: 'Something went wrong. Please try again.' };
      }
    }
    // Next.js redirect throws a special error which must be re-thrown
    throw error;
  }
}

export async function logoutAction() {
  try {
    await signOut({ redirect: false });
  } catch {
    // Ignore errors during sign out
  }
  redirect('/login');
}

export async function getCurrentUser() {
  const session = await auth();
  return session?.user || null;
}
