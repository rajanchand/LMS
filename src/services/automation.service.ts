import { prisma } from '@/lib/prisma';
import {
  TriggerType,
  ActionType,
  LogicGate,
  AutomationRunStatus,
  NotificationType,
  EnrollmentStatus,
} from '@/generated/prisma/enums';
import { NotificationService } from './notification.service';
import { EmailService } from './email.service';

export interface EvaluateAutomationParams {
  companyId: string;
  triggerType: TriggerType;
  userId?: string | null;
  context?: Record<string, string>;
}

export class AutomationService {
  /**
   * Evaluates and runs all enabled automations matching a trigger event
   */
  static async evaluateAndRun(params: EvaluateAutomationParams) {
    const startTime = Date.now();

    try {
      const automations = await prisma.automation.findMany({
        where: {
          companyId: params.companyId,
          triggerType: params.triggerType,
          enabled: true,
        },
        include: {
          conditions: { orderBy: { order: 'asc' } },
          actions: { orderBy: { order: 'asc' } },
        },
      });

      if (automations.length === 0) return [];

      let user: any = null;
      if (params.userId) {
        user = await prisma.user.findUnique({
          where: { id: params.userId },
          include: {
            department: true,
            location: true,
            manager: true,
            team: true,
          },
        });
      }

      const runResults = [];

      for (const automation of automations) {
        const runStartTime = Date.now();
        let conditionsPassed = true;
        const evaluatedConditions: any[] = [];
        const executedActions: any[] = [];

        // Evaluate conditions if any
        if (automation.conditions.length > 0) {
          let currentGroupResult = true;

          for (let i = 0; i < automation.conditions.length; i++) {
            const condition = automation.conditions[i];
            const condResult = this.evaluateSingleCondition(condition, user, params.context || {});

            evaluatedConditions.push({
              field: condition.field,
              operator: condition.operator,
              expectedValue: condition.value,
              logicGate: condition.logicGate,
              passed: condResult,
            });

            if (i === 0) {
              currentGroupResult = condResult;
            } else {
              if (condition.logicGate === LogicGate.OR) {
                currentGroupResult = currentGroupResult || condResult;
              } else {
                currentGroupResult = currentGroupResult && condResult;
              }
            }
          }

          conditionsPassed = currentGroupResult;
        }

        if (conditionsPassed) {
          let runError: string | null = null;

          // Execute Actions
          for (const action of automation.actions) {
            try {
              const actionResult = await this.executeAction(action, user, params.context || {});
              executedActions.push({
                actionType: action.actionType,
                config: action.config,
                status: 'SUCCESS',
                result: actionResult,
              });
            } catch (err: any) {
              console.error(`Failed to execute action ${action.actionType}:`, err);
              runError = err.message || 'Action failed';
              executedActions.push({
                actionType: action.actionType,
                config: action.config,
                status: 'FAILURE',
                error: runError,
              });
            }
          }

          const duration = Date.now() - runStartTime;
          const status = runError ? AutomationRunStatus.FAILURE : AutomationRunStatus.SUCCESS;

          // Record run
          const run = await prisma.automationRun.create({
            data: {
              automationId: automation.id,
              triggerEvent: params.triggerType,
              userId: params.userId || null,
              status,
              duration,
              conditionsEvaluated: evaluatedConditions,
              actionsExecuted: executedActions,
              errorMessage: runError,
            },
          });

          // Update automation stats
          await prisma.automation.update({
            where: { id: automation.id },
            data: {
              lastExecutedAt: new Date(),
              successCount: status === AutomationRunStatus.SUCCESS ? { increment: 1 } : undefined,
              failureCount: status === AutomationRunStatus.FAILURE ? { increment: 1 } : undefined,
            },
          });

          runResults.push(run);
        }
      }

      return runResults;
    } catch (globalErr) {
      console.error('Error running automation pipeline:', globalErr);
      return [];
    }
  }

  private static evaluateSingleCondition(
    condition: { field: string; operator: string; value: string },
    user: any,
    context: Record<string, string>
  ): boolean {
    let actualValue = '';

    const field = condition.field.toLowerCase();
    if (field === 'department' || field === 'departmentname') {
      actualValue = user?.department?.name || '';
    } else if (field === 'jobtitle' || field === 'title') {
      actualValue = user?.jobTitle || '';
    } else if (field === 'location' || field === 'locationname') {
      actualValue = user?.location?.name || '';
    } else if (field === 'employmentstatus' || field === 'status') {
      actualValue = user?.employmentStatus || '';
    } else if (field === 'role') {
      actualValue = user?.role || '';
    } else if (field === 'score') {
      actualValue = context['score'] || '';
    } else if (field === 'coursestatus') {
      actualValue = context['courseStatus'] || '';
    } else if (field === 'manager') {
      actualValue = user?.managerId ? 'exists' : 'none';
    } else {
      actualValue = context[condition.field] || '';
    }

    const expected = condition.value.toLowerCase().trim();
    const actual = String(actualValue).toLowerCase().trim();

    switch (condition.operator.toLowerCase()) {
      case 'equals':
      case '==':
      case '=':
        return actual === expected;
      case 'not_equals':
      case '!=':
        return actual !== expected;
      case 'contains':
        return actual.includes(expected);
      case 'not_contains':
        return !actual.includes(expected);
      case 'greater_than':
      case '>':
        return Number(actual) > Number(expected);
      case 'less_than':
      case '<':
        return Number(actual) < Number(expected);
      case 'is_empty':
        return actual === '';
      case 'is_not_empty':
        return actual !== '';
      default:
        return actual === expected;
    }
  }

  private static async executeAction(action: any, user: any, context: Record<string, string>) {
    const config = (action.config as Record<string, any>) || {};

    switch (action.actionType) {
      case ActionType.ASSIGN_COURSE: {
        if (!user || !config.courseId) return null;
        let dueDate: Date | undefined;
        if (config.dueInDays) {
          dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + Number(config.dueInDays));
        }

        const enrollment = await prisma.courseEnrollment.upsert({
          where: {
            userId_courseId: {
              userId: user.id,
              courseId: config.courseId,
            },
          },
          update: { dueDate },
          create: {
            userId: user.id,
            courseId: config.courseId,
            status: EnrollmentStatus.NOT_STARTED,
            progress: 0,
            dueDate,
          },
        });

        // Send notification
        const course = await prisma.course.findUnique({ where: { id: config.courseId } });
        if (course) {
          await NotificationService.send({
            userId: user.id,
            companyId: user.companyId,
            type: NotificationType.COURSE_ASSIGNED,
            title: 'New Course Assigned (Automated)',
            message: `You have been automatically enrolled in "${course.title}".`,
            metadata: { courseId: course.id },
          });
        }

        return enrollment;
      }

      case ActionType.ASSIGN_LEARNING_PATH: {
        if (!user || !config.learningPathId) return null;
        const lp = await prisma.learningPath.findUnique({
          where: { id: config.learningPathId },
          include: { courses: true },
        });
        if (!lp) return null;

        await prisma.learningPathEnrollment.upsert({
          where: {
            userId_learningPathId: {
              userId: user.id,
              learningPathId: config.learningPathId,
            },
          },
          update: {},
          create: {
            userId: user.id,
            learningPathId: config.learningPathId,
            status: EnrollmentStatus.IN_PROGRESS,
            progress: 0,
          },
        });

        for (const c of lp.courses) {
          await prisma.courseEnrollment.upsert({
            where: {
              userId_courseId: {
                userId: user.id,
                courseId: c.courseId,
              },
            },
            update: {},
            create: {
              userId: user.id,
              courseId: c.courseId,
              status: EnrollmentStatus.NOT_STARTED,
              progress: 0,
            },
          });
        }

        await NotificationService.send({
          userId: user.id,
          companyId: user.companyId,
          type: NotificationType.COURSE_ASSIGNED,
          title: 'Learning Path Assigned (Automated)',
          message: `You have been enrolled in "${lp.title}".`,
          metadata: { learningPathId: lp.id },
        });

        return { learningPathId: lp.id };
      }

      case ActionType.SEND_NOTIFICATION: {
        if (!user) return null;
        return NotificationService.send({
          userId: user.id,
          companyId: user.companyId,
          type: NotificationType.GENERAL,
          title: config.title || 'LMS Notification',
          message: config.message || '',
        });
      }

      case ActionType.SEND_EMAIL: {
        if (!user) return null;
        return EmailService.send({
          companyId: user.companyId,
          to: user.email,
          subject: config.subject || 'LMS Update',
          body: config.body || 'You have an update in your LMS portal.',
          variables: {
            employeeName: `${user.firstName} ${user.lastName}`,
            courseName: context['courseName'] || '',
            dueDate: context['dueDate'] || '',
            managerName: user.manager ? `${user.manager.firstName} ${user.manager.lastName}` : 'Manager',
          },
        });
      }

      case ActionType.NOTIFY_MANAGER: {
        if (!user?.managerId) return null;
        return NotificationService.send({
          userId: user.managerId,
          companyId: user.companyId,
          type: NotificationType.MANAGER_ESCALATION,
          title: 'Team Member Training Alert',
          message: `${user.firstName} ${user.lastName}: ${config.message || 'requires your attention for training.'}`,
          metadata: { employeeId: user.id },
        });
      }

      case ActionType.NOTIFY_HR: {
        if (!user) return null;
        const hrUsers = await prisma.user.findMany({
          where: {
            companyId: user.companyId,
            role: { in: ['COMPANY_ADMIN', 'SUPER_ADMIN'] },
          },
        });

        for (const hr of hrUsers) {
          await NotificationService.send({
            userId: hr.id,
            companyId: user.companyId,
            type: NotificationType.MANAGER_ESCALATION,
            title: 'HR Compliance Alert',
            message: `Compliance Escalation: ${user.firstName} ${user.lastName} (${user.department?.name || 'Department'}) - ${config.message || 'Overdue compliance requirement'}`,
            metadata: { employeeId: user.id },
          });
        }
        return { notifiedCount: hrUsers.length };
      }

      default:
        return { executed: true };
    }
  }

  // Automation CRUD & Execution Logs
  static async getAutomations(companyId: string) {
    return prisma.automation.findMany({
      where: { companyId },
      include: {
        conditions: { orderBy: { order: 'asc' } },
        actions: { orderBy: { order: 'asc' } },
        createdBy: {
          select: { firstName: true, lastName: true },
        },
        _count: {
          select: { runs: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getAutomationById(id: string, companyId?: string) {
    const where: any = { id };
    if (companyId) where.companyId = companyId;

    return prisma.automation.findFirst({
      where,
      include: {
        conditions: { orderBy: { order: 'asc' } },
        actions: { orderBy: { order: 'asc' } },
        createdBy: {
          select: { firstName: true, lastName: true, email: true },
        },
        runs: {
          orderBy: { executedAt: 'desc' },
          take: 20,
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });
  }

  static async createAutomation(data: {
    companyId: string;
    name: string;
    description?: string;
    triggerType: TriggerType;
    triggerConfig?: any;
    createdById?: string;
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
    return prisma.automation.create({
      data: {
        companyId: data.companyId,
        name: data.name,
        description: data.description,
        triggerType: data.triggerType,
        triggerConfig: data.triggerConfig ?? {},
        createdById: data.createdById,
        conditions: {
          create: data.conditions.map((cond, idx) => ({
            field: cond.field,
            operator: cond.operator,
            value: cond.value,
            logicGate: cond.logicGate || LogicGate.AND,
            order: idx,
          })),
        },
        actions: {
          create: data.actions.map((act, idx) => ({
            actionType: act.actionType,
            config: act.config ?? {},
            order: idx,
          })),
        },
      },
      include: {
        conditions: true,
        actions: true,
      },
    });
  }

  static async toggleAutomation(id: string, enabled: boolean) {
    return prisma.automation.update({
      where: { id },
      data: { enabled },
    });
  }

  static async deleteAutomation(id: string) {
    return prisma.automation.delete({ where: { id } });
  }

  static async getExecutionLogs(companyId: string, limit = 50) {
    return prisma.automationRun.findMany({
      where: {
        automation: { companyId },
      },
      include: {
        automation: { select: { id: true, name: true, triggerType: true } },
        user: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { executedAt: 'desc' },
      take: limit,
    });
  }
}
