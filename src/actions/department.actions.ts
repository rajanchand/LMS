'use server';

import { auth } from '@/lib/auth';
import { canManageDepartments } from '@/lib/permissions';
import { DepartmentService } from '@/services/department.service';
import { AuditService } from '@/services/audit.service';
import { revalidatePath } from 'next/cache';

export async function createDepartmentAction(data: { name: string; description?: string }) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const dept = await DepartmentService.createDepartment({
      companyId: session.user.companyId,
      name: data.name,
      description: data.description,
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'DEPARTMENT_CREATED',
      entityType: 'Department',
      entityId: dept.id,
      metadata: { name: dept.name },
    });

    revalidatePath('/admin/departments');
    return { success: true, department: dept };
  } catch (error: any) {
    return { error: error.message || 'Failed to create department.' };
  }
}

export async function updateDepartmentAction(id: string, data: { name: string; description?: string }) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const dept = await DepartmentService.updateDepartment(id, session.user.companyId, data);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'DEPARTMENT_UPDATED',
      entityType: 'Department',
      entityId: id,
      metadata: data,
    });

    revalidatePath('/admin/departments');
    return { success: true, department: dept };
  } catch (error: any) {
    return { error: error.message || 'Failed to update department.' };
  }
}

export async function deleteDepartmentAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    await DepartmentService.deleteDepartment(id, session.user.companyId);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'DEPARTMENT_DELETED',
      entityType: 'Department',
      entityId: id,
    });

    revalidatePath('/admin/departments');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete department.' };
  }
}

// ─── Subdepartment / Team Actions ─────────────────────

export async function createTeamAction(data: { departmentId: string; name: string }) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const team = await DepartmentService.createTeam(data);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'SUBDEPARTMENT_CREATED',
      entityType: 'Team',
      entityId: team.id,
      metadata: { name: team.name, departmentId: data.departmentId },
    });

    revalidatePath('/admin/departments');
    return { success: true, team };
  } catch (error: any) {
    return { error: error.message || 'Failed to create subdepartment.' };
  }
}

export async function updateTeamAction(id: string, name: string) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const team = await DepartmentService.updateTeam(id, name.trim());

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'SUBDEPARTMENT_UPDATED',
      entityType: 'Team',
      entityId: id,
      metadata: { name },
    });

    revalidatePath('/admin/departments');
    return { success: true, team };
  } catch (error: any) {
    return { error: error.message || 'Failed to update subdepartment.' };
  }
}

export async function deleteTeamAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    await DepartmentService.deleteTeam(id);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'SUBDEPARTMENT_DELETED',
      entityType: 'Team',
      entityId: id,
    });

    revalidatePath('/admin/departments');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete subdepartment.' };
  }
}

// ─── Location Actions ────────────────────────────────

export async function createLocationAction(data: { name: string; address?: string }) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const loc = await DepartmentService.createLocation({
      companyId: session.user.companyId,
      name: data.name,
      address: data.address,
    });

    revalidatePath('/admin/departments');
    return { success: true, location: loc };
  } catch (error: any) {
    return { error: error.message || 'Failed to create location.' };
  }
}

export async function deleteLocationAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageDepartments(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    await DepartmentService.deleteLocation(id, session.user.companyId);
    revalidatePath('/admin/departments');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete location.' };
  }
}
