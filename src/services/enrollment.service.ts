import { prisma } from '@/lib/prisma';
import { EnrollmentStatus, TriggerType } from '@/generated/prisma/enums';
import { AutomationService } from './automation.service';
import { CertificateService } from './certificate.service';

export class EnrollmentService {
  static async enrollUser(data: {
    userId: string;
    courseId: string;
    assignedById?: string | null;
    dueDate?: Date | null;
  }) {
    const course = await prisma.course.findUnique({
      where: { id: data.courseId },
    });

    if (!course) throw new Error('Course not found');

    let dueDate = data.dueDate;
    if (!dueDate && course.dueInDays) {
      dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + course.dueInDays);
    }

    const enrollment = await prisma.courseEnrollment.upsert({
      where: {
        userId_courseId: {
          userId: data.userId,
          courseId: data.courseId,
        },
      },
      update: {
        dueDate: dueDate ?? undefined,
        assignedById: data.assignedById ?? undefined,
      },
      create: {
        userId: data.userId,
        courseId: data.courseId,
        assignedById: data.assignedById || null,
        dueDate,
        status: EnrollmentStatus.NOT_STARTED,
        progress: 0,
      },
      include: {
        course: true,
        user: true,
      },
    });

    // Trigger automation event
    await AutomationService.evaluateAndRun({
      companyId: enrollment.user.companyId,
      triggerType: TriggerType.COURSE_ASSIGNED,
      userId: data.userId,
      context: {
        courseId: data.courseId,
        courseName: course.title,
        dueDate: dueDate?.toISOString() ?? '',
      },
    });

    return enrollment;
  }

  static async getUserEnrollments(userId: string, status?: EnrollmentStatus) {
    const where: any = { userId };
    if (status) where.status = status;

    return prisma.courseEnrollment.findMany({
      where,
      include: {
        course: {
          include: {
            category: true,
            instructor: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
            modules: {
              include: {
                lessons: true,
              },
            },
          },
        },
      },
      orderBy: { assignedAt: 'desc' },
    });
  }

  static async getEnrollment(userId: string, courseId: string) {
    return prisma.courseEnrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
      include: {
        course: {
          include: {
            modules: {
              orderBy: { order: 'asc' },
              include: {
                lessons: {
                  orderBy: { order: 'asc' },
                },
              },
            },
            quizzes: {
              include: {
                questions: {
                  include: { options: true },
                },
              },
            },
          },
        },
      },
    });
  }

  static async updateLessonProgress(data: {
    userId: string;
    lessonId: string;
    completed: boolean;
    watchProgress?: number;
  }) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: data.lessonId },
      include: {
        module: {
          include: {
            course: {
              include: {
                modules: {
                  include: {
                    lessons: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!lesson) throw new Error('Lesson not found');

    const courseId = lesson.module.course.id;

    // Upsert lesson progress
    const progressRecord = await prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId: data.userId,
          lessonId: data.lessonId,
        },
      },
      update: {
        completed: data.completed,
        watchProgress: data.watchProgress ?? undefined,
        completedAt: data.completed ? new Date() : null,
      },
      create: {
        userId: data.userId,
        lessonId: data.lessonId,
        completed: data.completed,
        watchProgress: data.watchProgress ?? 0,
        completedAt: data.completed ? new Date() : null,
      },
    });

    // Calculate total course progress
    const allCourseLessons = lesson.module.course.modules.flatMap((m) => m.lessons);
    const totalLessons = allCourseLessons.length;

    if (totalLessons > 0) {
      const completedCount = await prisma.lessonProgress.count({
        where: {
          userId: data.userId,
          lessonId: { in: allCourseLessons.map((l) => l.id) },
          completed: true,
        },
      });

      const calculatedProgress = Math.round((completedCount / totalLessons) * 100);
      const isComplete = calculatedProgress === 100;

      let enrollment = await prisma.courseEnrollment.findUnique({
        where: { userId_courseId: { userId: data.userId, courseId } },
      });

      if (!enrollment) {
        enrollment = await this.enrollUser({ userId: data.userId, courseId });
      }

      const startedAt = enrollment.startedAt || new Date();
      const completedAt = isComplete ? new Date() : null;
      const status = isComplete
        ? EnrollmentStatus.COMPLETED
        : EnrollmentStatus.IN_PROGRESS;

      await prisma.courseEnrollment.update({
        where: { userId_courseId: { userId: data.userId, courseId } },
        data: {
          progress: calculatedProgress,
          status,
          startedAt,
          completedAt,
        },
      });

      // If course is completed
      if (isComplete && enrollment.status !== EnrollmentStatus.COMPLETED) {
        const user = await prisma.user.findUnique({ where: { id: data.userId } });
        if (user) {
          // Generate certificate if enabled
          if (lesson.module.course.certificateEnabled) {
            await CertificateService.generateCertificate({
              userId: data.userId,
              courseId,
              companyId: user.companyId,
            });
          }

          // Trigger automation event
          await AutomationService.evaluateAndRun({
            companyId: user.companyId,
            triggerType: TriggerType.COURSE_COMPLETED,
            userId: data.userId,
            context: {
              courseId,
              courseName: lesson.module.course.title,
            },
          });
        }
      }
    }

    return progressRecord;
  }
}
