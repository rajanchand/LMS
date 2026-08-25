'use server';

import { auth } from '@/lib/auth';
import { canManageAutomations } from '@/lib/permissions';
import { AutomationService } from '@/services/automation.service';
import { AuditService } from '@/services/audit.service';
import { revalidatePath } from 'next/cache';
import { TriggerType, ActionType, LogicGate } from '@/generated/prisma/enums';

export async function createAutomationAction(data: {
  name: string;
  description?: string;
  triggerType: TriggerType;
  triggerConfig?: any;
  conditions: {
    field: string;
    operator: string;
    value: string;
    logicGate?: LogicGate;
  }[];
  actions: {
    actionType: ActionType;
    config: any;
  }[];
}) {
  const session = await auth();
  if (!session?.user || !canManageAutomations(session.user)) return { error: 'Unauthorized.' };

  try {
    const automation = await AutomationService.createAutomation({
      companyId: session.user.companyId,
      createdById: session.user.id,
      ...data,
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'AUTOMATION_CREATED',
      entityType: 'Automation',
      entityId: automation.id,
      metadata: { name: automation.name, triggerType: automation.triggerType },
    });

    revalidatePath('/admin/automations');
    return { success: true, automation };
  } catch (error: any) {
    return { error: error.message || 'Failed to create automation workflow.' };
  }
}

export async function toggleAutomationAction(id: string, enabled: boolean) {
  const session = await auth();
  if (!session?.user || !canManageAutomations(session.user)) return { error: 'Unauthorized.' };

  try {
    const automation = await AutomationService.toggleAutomation(id, enabled);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: enabled ? 'AUTOMATION_ENABLED' : 'AUTOMATION_DISABLED',
      entityType: 'Automation',
      entityId: id,
    });

    revalidatePath('/admin/automations');
    return { success: true, automation };
  } catch (error: any) {
    return { error: error.message || 'Failed to toggle automation.' };
  }
}

export async function deleteAutomationAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageAutomations(session.user)) return { error: 'Unauthorized.' };

  try {
    await AutomationService.deleteAutomation(id);

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'AUTOMATION_DELETED',
      entityType: 'Automation',
      entityId: id,
    });

    revalidatePath('/admin/automations');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete automation.' };
  }
}

export async function testRunAutomationAction(triggerType: TriggerType, userId?: string) {
  const session = await auth();
  if (!session?.user || !canManageAutomations(session.user)) return { error: 'Unauthorized.' };

  try {
    const runs = await AutomationService.evaluateAndRun({
      companyId: session.user.companyId,
      triggerType,
      userId: userId || session.user.id,
    });

    revalidatePath('/admin/automations');
    return { success: true, runsCount: runs.length, runs };
  } catch (error: any) {
    return { error: error.message || 'Failed to run test automation.' };
  }
}
