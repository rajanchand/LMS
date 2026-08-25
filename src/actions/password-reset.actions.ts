'use server';

import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { EmailService } from '@/services/email.service';
import { rateLimitPasswordReset } from '@/lib/rate-limit';
import { EmploymentStatus } from '@/generated/prisma/enums';

export async function requestPasswordResetAction(emailRaw: string) {
  const email = emailRaw.toLowerCase().trim();
  if (!email || !email.includes('@')) {
    return { error: 'Enter a valid work email.' };
  }

  if (!(await rateLimitPasswordReset(email))) {
    return { error: 'Too many reset requests. Try again later.' };
  }

  // Always return success to avoid account enumeration
  const genericSuccess = {
    success: true as const,
    message: 'If that email exists, a reset link has been sent.',
  };

  const user = await prisma.user.findFirst({
    where: {
      email,
      deletedAt: null,
      employmentStatus: EmploymentStatus.ACTIVE,
    },
  });

  if (!user) {
    return genericSuccess;
  }

  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt,
    },
  });

  const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  await EmailService.send({
    companyId: user.companyId,
    to: user.email,
    subject: 'Reset your LMS password',
    body: `Hi ${user.firstName},\n\nReset your password using this link (expires in 1 hour):\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
  });

  return genericSuccess;
}

export async function resetPasswordAction(token: string, newPassword: string) {
  if (!token) {
    return { error: 'Invalid or missing reset token.' };
  }
  if (!newPassword || newPassword.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { error: 'This reset link is invalid or has expired.' };
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return { success: true, message: 'Password updated. You can sign in now.' };
}
