import { prisma } from '@/lib/prisma';
import { EnrollmentStatus, TriggerType } from '@/generated/prisma/enums';
import { AutomationService } from '@/services/automation.service';

const BATCH_SIZE = 100;

export class CronRunner {
  static async runScheduledChecks() {
    console.log('[Cron] Running scheduled LMS compliance and reminder checks...');
    const now = new Date();
    const results = {
      overdueChecked: 0,
      remindersSent: 0,
      expiringCertsChecked: 0,
    };

    try {
      let overdueCursor: string | undefined;
      for (;;) {
        const overdueEnrollments = await prisma.courseEnrollment.findMany({
          where: {
            status: { not: EnrollmentStatus.COMPLETED },
            dueDate: { lt: now },
            ...(overdueCursor ? { id: { gt: overdueCursor } } : {}),
          },
          include: {
            user: { select: { id: true, companyId: true } },
            course: { select: { id: true, title: true } },
          },
          orderBy: { id: 'asc' },
          take: BATCH_SIZE,
        });

        if (overdueEnrollments.length === 0) break;

        for (const enr of overdueEnrollments) {
          results.overdueChecked++;
          await AutomationService.evaluateAndRun({
            companyId: enr.user.companyId,
            triggerType: TriggerType.COURSE_OVERDUE,
            userId: enr.userId,
            context: {
              courseId: enr.courseId,
              courseName: enr.course.title,
              dueDate: enr.dueDate ? enr.dueDate.toISOString() : '',
            },
          });
        }

        overdueCursor = overdueEnrollments[overdueEnrollments.length - 1].id;
        if (overdueEnrollments.length < BATCH_SIZE) break;
      }

      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

      let reminderCursor: string | undefined;
      for (;;) {
        const approachingEnrollments = await prisma.courseEnrollment.findMany({
          where: {
            status: { not: EnrollmentStatus.COMPLETED },
            dueDate: {
              gte: now,
              lte: threeDaysFromNow,
            },
            ...(reminderCursor ? { id: { gt: reminderCursor } } : {}),
          },
          include: {
            user: { select: { id: true, companyId: true } },
            course: { select: { id: true, title: true } },
          },
          orderBy: { id: 'asc' },
          take: BATCH_SIZE,
        });

        if (approachingEnrollments.length === 0) break;

        for (const enr of approachingEnrollments) {
          results.remindersSent++;
          await AutomationService.evaluateAndRun({
            companyId: enr.user.companyId,
            triggerType: TriggerType.COURSE_DEADLINE_APPROACHING,
            userId: enr.userId,
            context: {
              courseId: enr.courseId,
              courseName: enr.course.title,
              dueDate: enr.dueDate ? enr.dueDate.toISOString() : '',
            },
          });
        }

        reminderCursor = approachingEnrollments[approachingEnrollments.length - 1].id;
        if (approachingEnrollments.length < BATCH_SIZE) break;
      }

      console.log('[Cron] Scheduled checks completed:', results);
      return results;
    } catch (err) {
      console.error('[Cron] Error during scheduled checks:', err);
      return results;
    }
  }
}
