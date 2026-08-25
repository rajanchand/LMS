import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { Role, EmploymentStatus } from '@/generated/prisma/enums';
import { rateLimitLogin } from '@/lib/rate-limit';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name: string;
      role: Role;
      companyId: string;
      departmentId?: string | null;
      teamId?: string | null;
      avatar?: string | null;
      employeeId?: string | null;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    email: string;
    name: string;
    role: Role;
    companyId: string;
    departmentId?: string | null;
    teamId?: string | null;
    avatar?: string | null;
    employeeId?: string | null;
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    id: string;
    email: string;
    name: string;
    role: Role;
    companyId: string;
    departmentId?: string | null;
    teamId?: string | null;
    avatar?: string | null;
    employeeId?: string | null;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const email = String(credentials.email).toLowerCase().trim();
        const password = String(credentials.password);

        if (!(await rateLimitLogin(email))) {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: {
            email,
            deletedAt: null,
            employmentStatus: EmploymentStatus.ACTIVE,
          },
        });

        if (!user || !user.passwordHash) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`.trim(),
          role: user.role,
          companyId: user.companyId,
          departmentId: user.departmentId,
          teamId: user.teamId,
          avatar: user.avatar,
          employeeId: user.employeeId,
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 14 * 24 * 60 * 60, // 14 days
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.email = user.email!;
        token.name = user.name!;
        token.role = user.role;
        token.companyId = user.companyId;
        token.departmentId = user.departmentId;
        token.teamId = user.teamId;
        token.avatar = user.avatar;
        token.employeeId = user.employeeId;
      }
      if (trigger === 'update' && session?.user) {
        token.name = session.user.name ?? token.name;
        token.avatar = session.user.avatar ?? token.avatar;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
        session.user.role = token.role as Role;
        session.user.companyId = token.companyId as string;
        session.user.departmentId = token.departmentId as string | null;
        session.user.teamId = token.teamId as string | null;
        session.user.avatar = token.avatar as string | null;
        session.user.employeeId = token.employeeId as string | null;
      }
      return session;
    },
  },
});
