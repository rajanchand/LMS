'use server';

import { auth } from '@/lib/auth';
import {
  canManageUsers,
  isCompanyAdmin,
  canAssignRole,
} from '@/lib/permissions';
import { UserService, CreateUserInput } from '@/services/user.service';
import { AuditService } from '@/services/audit.service';
import { revalidatePath } from 'next/cache';
import { Role, EmploymentStatus } from '@/generated/prisma/enums';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { changePasswordSchema, createEmployeeSchema } from '@/lib/validation';

export async function createEmployeeAction(data: {
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone?: string;
  jobTitle?: string;
  employeeId?: string;
  role?: Role;
  departmentId?: string;
  teamId?: string;
  locationId?: string;
  managerId?: string;
  employmentStatus?: EmploymentStatus;
}) {
  const session = await auth();
  if (!session?.user || !canManageUsers(session.user)) {
    return { error: 'Unauthorized. You do not have permission to add employees.' };
  }

  const parsed = createEmployeeSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid input.' };
  }

  if (parsed.data.role && !canAssignRole(session.user, parsed.data.role)) {
    return { error: 'You do not have permission to assign this role.' };
  }

  try {
    const result = await UserService.createUser({
      companyId: session.user.companyId,
      ...parsed.data,
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: result.user.id,
      metadata: {
        email: result.user.email,
        role: result.user.role,
        name: `${result.user.firstName} ${result.user.lastName}`,
      },
    });

    revalidatePath('/admin/employees');
    revalidatePath('/admin');
    return {
      success: true,
      user: result.user,
      temporaryPassword: result.temporaryPassword,
    };
  } catch (error: any) {
    return { error: error.message || 'Failed to create employee.' };
  }
}

export async function updateEmployeeAction(id: string, data: Partial<CreateUserInput>) {
  const session = await auth();
  if (!session?.user || !canManageUsers(session.user)) {
    return { error: 'Unauthorized.' };
  }

  if (data.role !== undefined && !canAssignRole(session.user, data.role)) {
    return { error: 'You do not have permission to assign this role.' };
  }

  try {
    const user = await UserService.updateUser(id, session.user.companyId, data);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_UPDATED',
      entityType: 'User',
      entityId: id,
      metadata: data,
    });

    revalidatePath(`/admin/employees/${id}`);
    revalidatePath('/admin/employees');
    return { success: true, user };
  } catch (error: any) {
    return { error: error.message || 'Failed to update employee.' };
  }
}

/**
 * Admin resets/changes password for a target user
 */
export async function changeEmployeePasswordAction(
  targetUserId: string,
  newPassword: string,
) {
  const session = await auth();
  if (!session?.user || !canManageUsers(session.user)) {
    return { error: 'Unauthorized. Only admins can reset passwords.' };
  }

  const parsed = changePasswordSchema.safeParse({ newPassword });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid password.' };
  }

  try {
    const target = await prisma.user.findFirst({
      where: {
        id: targetUserId,
        companyId: session.user.companyId,
        deletedAt: null,
      },
    });

    if (!target) {
      return { error: 'User not found.' };
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({
      where: { id: target.id },
      data: { passwordHash },
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_PASSWORD_CHANGED',
      entityType: 'User',
      entityId: targetUserId,
      metadata: { changedBy: session.user.email },
    });

    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to change password.' };
  }
}

/**
 * Logged-in user updates their own personal profile
 */
export async function updateSelfProfileAction(data: {
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
}) {
  const session = await auth();
  if (!session?.user) {
    return { error: 'Unauthorized.' };
  }

  try {
    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phone: data.phone?.trim() || null,
        avatar: data.avatar || null,
      },
    });

    revalidatePath('/profile');
    revalidatePath('/dashboard');
    return { success: true, user };
  } catch (error: any) {
    return { error: error.message || 'Failed to update profile.' };
  }
}

/**
 * Logged-in user changes their own password
 */
export async function changeSelfPasswordAction(data: {
  currentPassword?: string;
  newPassword: string;
}) {
  const session = await auth();
  if (!session?.user) {
    return { error: 'Unauthorized.' };
  }

  const parsed = changePasswordSchema.safeParse({ newPassword: data.newPassword });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Invalid password.' };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) return { error: 'User not found.' };

    if (user.passwordHash) {
      if (!data.currentPassword) {
        return { error: 'Current password is required.' };
      }
      const isValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
      if (!isValid) {
        return { error: 'Current password is incorrect.' };
      }
    }

    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { passwordHash },
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_PASSWORD_SELF_CHANGED',
      entityType: 'User',
      entityId: session.user.id,
      metadata: { email: session.user.email },
    });

    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to change password.' };
  }
}

/**
 * Assign a role (e.g. MANAGER/TRAINER) and optionally a department to a user
 * This effectively makes them a supervisor/HOD of that department
 */
export async function assignRoleAction(
  targetUserId: string,
  role: Role,
  departmentId?: string,
) {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) {
    return { error: 'Unauthorized. Only admins can assign roles.' };
  }

  if (!canAssignRole(session.user, role)) {
    return { error: 'You do not have permission to assign this role.' };
  }

  try {
    const target = await prisma.user.findFirst({
      where: {
        id: targetUserId,
        companyId: session.user.companyId,
        deletedAt: null,
      },
    });

    if (!target) {
      return { error: 'User not found.' };
    }

    const updateData: { role: Role; departmentId?: string } = { role };
    if (departmentId) {
      updateData.departmentId = departmentId;
    }

    const user = await prisma.user.update({
      where: { id: target.id },
      data: updateData,
      include: { department: true },
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_ROLE_ASSIGNED',
      entityType: 'User',
      entityId: targetUserId,
      metadata: {
        role,
        department: user.department?.name || 'None',
        assignedBy: session.user.email,
      },
    });

    revalidatePath(`/admin/employees/${targetUserId}`);
    revalidatePath('/admin/employees');
    return { success: true, user };
  } catch (error: any) {
    return { error: error.message || 'Failed to assign role.' };
  }
}

/**
 * Assign staff to a manager/supervisor: sets managerId on the target user
 */
export async function assignStaffToManagerAction(
  staffUserId: string,
  managerId: string,
) {
  const session = await auth();
  if (!session?.user || !isCompanyAdmin(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const [staff, manager] = await Promise.all([
      prisma.user.findFirst({
        where: {
          id: staffUserId,
          companyId: session.user.companyId,
          deletedAt: null,
        },
      }),
      prisma.user.findFirst({
        where: {
          id: managerId,
          companyId: session.user.companyId,
          deletedAt: null,
        },
      }),
    ]);

    if (!staff || !manager) {
      return { error: 'Staff or manager not found in your company.' };
    }

    await prisma.user.update({
      where: { id: staff.id },
      data: { managerId: manager.id },
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'STAFF_ASSIGNED_TO_MANAGER',
      entityType: 'User',
      entityId: staffUserId,
      metadata: { managerId },
    });

    revalidatePath('/admin/employees');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to assign staff to manager.' };
  }
}

export async function deactivateEmployeeAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageUsers(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    await UserService.deactivateUser(id, session.user.companyId);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_DEACTIVATED',
      entityType: 'User',
      entityId: id,
    });

    revalidatePath('/admin/employees');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to deactivate employee.' };
  }
}

export async function reactivateEmployeeAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageUsers(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    await UserService.reactivateUser(id, session.user.companyId);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USER_REACTIVATED',
      entityType: 'User',
      entityId: id,
    });

    revalidatePath('/admin/employees');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to reactivate employee.' };
  }
}

export async function bulkImportEmployeesAction(rows: Array<Record<string, string>>) {
  const session = await auth();
  if (!session?.user || !canManageUsers(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const result = await UserService.bulkImportUsers(session.user.companyId, rows);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'USERS_BULK_IMPORTED',
      entityType: 'User',
      metadata: { imported: result.imported, failed: result.failed },
    });

    revalidatePath('/admin/employees');
    return { success: true, ...result };
  } catch (error: any) {
    return { error: error.message || 'Failed to import employees.' };
  }
}
