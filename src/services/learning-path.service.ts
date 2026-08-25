import { prisma } from '@/lib/prisma';
import { EnrollmentStatus, TriggerType, NotificationType } from '@/generated/prisma/enums';
import { AutomationService } from './automation.service';
import { NotificationService } from './notification.service';

export class LearningPathService {
  static async getLearningPaths(companyId: string) {
    return prisma.learningPath.findMany({
      where: { companyId },
      include: {
        courses: {
          orderBy: { order: 'asc' },
          include: {
            course: {
              include: {
                category: true,
                _count: { select: { modules: true } },
              },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getLearningPathById(id: string, companyId?: string) {
    const where: any = { id };
    if (companyId) where.companyId = companyId;

    return prisma.learningPath.findFirst({
      where,
      include: {
        courses: {
          orderBy: { order: 'asc' },
          include: {
            course: {
              include: {
                category: true,
                modules: {
                  include: { lessons: true },
                },
              },
            },
          },
        },
        _count: {
          select: { enrollments: true },
        },
      },
    });
  }

  static async createLearningPath(data: {
    companyId: string;
    title: string;
    description?: string;
    thumbnail?: string;
    courseIds?: string[];
  }) {
    return prisma.learningPath.create({
      data: {
        companyId: data.companyId,
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        courses: {
          create: (data.courseIds || []).map((courseId, idx) => ({
            courseId,
            order: idx,
            required: true,
          })),
        },
      },
      include: {
        courses: true,
      },
    });
  }

  static async updateLearningPath(
    id: string,
    companyId: string,
    data: {
      title?: string;
      description?: string;
      thumbnail?: string;
      courseIds?: string[];
    }
  ) {
    if (data.courseIds) {
      await prisma.learningPathCourse.deleteMany({ where: { learningPathId: id } });
    }

    return prisma.learningPath.update({
      where: { id },
      data: {
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        courses: data.courseIds
          ? {
              create: data.courseIds.map((courseId, idx) => ({
                courseId,
                order: idx,
                required: true,
              })),
            }
          : undefined,
      },
    });
  }

  static async deleteLearningPath(id: string, companyId: string) {
    return prisma.learningPath.delete({ where: { id } });
  }

  static async enrollUser(data: { userId: string; learningPathId: string }) {
    const lp = await prisma.learningPath.findUnique({
      where: { id: data.learningPathId },
      include: {
        courses: { orderBy: { order: 'asc' } },
      },
    });

    if (!lp) throw new Error('Learning path not found');

    const enrollment = await prisma.learningPathEnrollment.upsert({
      where: {
        userId_learningPathId: {
          userId: data.userId,
          learningPathId: data.learningPathId,
        },
      },
      update: {},
      create: {
        userId: data.userId,
        learningPathId: data.learningPathId,
        status: EnrollmentStatus.IN_PROGRESS,
        progress: 0,
      },
    });

    // Automatically enroll user in all courses in the learning path
    for (const item of lp.courses) {
      await prisma.courseEnrollment.upsert({
        where: {
          userId_courseId: {
            userId: data.userId,
            courseId: item.courseId,
          },
        },
        update: {},
        create: {
          userId: data.userId,
          courseId: item.courseId,
          status: EnrollmentStatus.NOT_STARTED,
          progress: 0,
        },
      });
    }

    const user = await prisma.user.findUnique({ where: { id: data.userId } });
    if (user) {
      await NotificationService.send({
        userId: data.userId,
        companyId: user.companyId,
        type: NotificationType.COURSE_ASSIGNED,
        title: 'Learning Path Assigned',
        message: `You have been enrolled in the "${lp.title}" learning path (${lp.courses.length} courses).`,
        metadata: { learningPathId: lp.id },
      });
    }

    return enrollment;
  }

  static async getUserLearningPaths(userId: string) {
    const enrollments = await prisma.learningPathEnrollment.findMany({
      where: { userId },
      include: {
        learningPath: {
          include: {
            courses: {
              orderBy: { order: 'asc' },
              include: {
                course: {
                  include: {
                    category: true,
                    enrollments: {
                      where: { userId },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    return enrollments.map((enr) => {
      const courses = enr.learningPath.courses;
      const totalCourses = courses.length;
      let completedCount = 0;

      const courseProgressDetails = courses.map((c) => {
        const userCourseEnrollment = c.course.enrollments[0];
        const isComplete = userCourseEnrollment?.status === EnrollmentStatus.COMPLETED;
        if (isComplete) completedCount++;

        return {
          course: c.course,
          order: c.order,
          required: c.required,
          progress: userCourseEnrollment?.progress || 0,
          status: userCourseEnrollment?.status || EnrollmentStatus.NOT_STARTED,
        };
      });

      const calculatedProgress =
        totalCourses > 0 ? Math.round((completedCount / totalCourses) * 100) : 0;

      return {
        ...enr,
        calculatedProgress,
        courses: courseProgressDetails,
      };
    });
  }
}
