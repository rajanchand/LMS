'use server';

import { auth } from '@/lib/auth';
import { canManageCategories } from '@/lib/permissions';
import { prisma } from '@/lib/prisma';
import { AuditService } from '@/services/audit.service';
import { revalidatePath } from 'next/cache';

export async function createCategoryAction(data: { name: string }) {
  const session = await auth();
  if (!session?.user || !canManageCategories(session.user)) {
    return { error: 'Unauthorized. Only admins can create categories.' };
  }

  try {
    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const existing = await prisma.courseCategory.findFirst({
      where: { companyId: session.user.companyId, slug },
    });

    if (existing) {
      return { error: `Category "${data.name}" already exists.` };
    }

    const category = await prisma.courseCategory.create({
      data: {
        companyId: session.user.companyId,
        name: data.name.trim(),
        slug,
      },
    });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'CATEGORY_CREATED',
      entityType: 'CourseCategory',
      entityId: category.id,
      metadata: { name: category.name },
    });

    revalidatePath('/admin/courses');
    revalidatePath('/admin/courses/new');
    return { success: true, category };
  } catch (error: any) {
    return { error: error.message || 'Failed to create category.' };
  }
}

export async function updateCategoryAction(id: string, data: { name: string }) {
  const session = await auth();
  if (!session?.user || !canManageCategories(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    const slug = data.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const category = await prisma.courseCategory.update({
      where: { id },
      data: { name: data.name.trim(), slug },
    });

    revalidatePath('/admin/courses');
    return { success: true, category };
  } catch (error: any) {
    return { error: error.message || 'Failed to update category.' };
  }
}

export async function deleteCategoryAction(id: string) {
  const session = await auth();
  if (!session?.user || !canManageCategories(session.user)) {
    return { error: 'Unauthorized.' };
  }

  try {
    // Unlink courses from this category before deletion
    await prisma.course.updateMany({
      where: { categoryId: id },
      data: { categoryId: null },
    });

    await prisma.courseCategory.delete({ where: { id } });

    await AuditService.log({
      companyId: session.user.companyId,
      actorId: session.user.id,
      action: 'CATEGORY_DELETED',
      entityType: 'CourseCategory',
      entityId: id,
    });

    revalidatePath('/admin/courses');
    return { success: true };
  } catch (error: any) {
    return { error: error.message || 'Failed to delete category.' };
  }
}

export async function getCategoriesAction() {
  const session = await auth();
  if (!session?.user) return { error: 'Unauthorized.' };

  const categories = await prisma.courseCategory.findMany({
    where: { companyId: session.user.companyId },
    include: { _count: { select: { courses: true } } },
    orderBy: { name: 'asc' },
  });

  return { success: true, categories };
}
