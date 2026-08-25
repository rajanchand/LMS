import { prisma } from '@/lib/prisma';
import { CourseStatus, Difficulty, LessonType } from '@/generated/prisma/enums';

export interface CreateCourseInput {
  companyId: string;
  title: string;
  description?: string;
  thumbnail?: string;
  categoryId?: string | null;
  instructorId?: string | null;
  estimatedDuration?: number | null;
  difficulty?: Difficulty;
  mandatory?: boolean;
  certificateEnabled?: boolean;
  passPercentage?: number;
  dueInDays?: number | null;
  status?: CourseStatus;
}

export class CourseService {
  static async getCourses(params: {
    companyId: string;
    status?: CourseStatus;
    categoryId?: string;
    search?: string;
    difficulty?: Difficulty;
    mandatory?: boolean;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 12;
    const skip = (page - 1) * limit;

    const where: any = {
      companyId: params.companyId,
    };

    if (params.status) where.status = params.status;
    if (params.categoryId) where.categoryId = params.categoryId;
    if (params.difficulty) where.difficulty = params.difficulty;
    if (params.mandatory !== undefined) where.mandatory = params.mandatory;
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        include: {
          category: true,
          instructor: {
            select: { id: true, firstName: true, lastName: true, email: true, avatar: true },
          },
          _count: {
            select: {
              modules: true,
              enrollments: true,
              quizzes: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.course.count({ where }),
    ]);

    return { courses, total, page, totalPages: Math.ceil(total / limit) };
  }

  static async getCourseById(id: string, companyId?: string) {
    const where: any = { id };
    if (companyId) where.companyId = companyId;

    return prisma.course.findFirst({
      where,
      include: {
        category: true,
        instructor: {
          select: { id: true, firstName: true, lastName: true, email: true, avatar: true, jobTitle: true },
        },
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
              include: {
                options: true,
              },
            },
          },
        },
        enrollments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                avatar: true,
                jobTitle: true,
                department: true,
              },
            },
          },
          orderBy: { assignedAt: 'desc' },
          take: 50,
        },
        _count: {
          select: {
            enrollments: true,
            certificates: true,
          },
        },
      },
    });
  }

  static async createCourse(data: CreateCourseInput) {
    return prisma.course.create({
      data: {
        companyId: data.companyId,
        title: data.title,
        description: data.description,
        thumbnail: data.thumbnail,
        categoryId: data.categoryId || null,
        instructorId: data.instructorId || null,
        estimatedDuration: data.estimatedDuration,
        difficulty: data.difficulty || Difficulty.BEGINNER,
        mandatory: data.mandatory ?? false,
        certificateEnabled: data.certificateEnabled ?? false,
        passPercentage: data.passPercentage ?? 70,
        dueInDays: data.dueInDays,
        status: data.status || CourseStatus.DRAFT,
      },
    });
  }

  static async updateCourse(id: string, companyId: string, data: Partial<CreateCourseInput>) {
    const existing = await prisma.course.findFirst({ where: { id, companyId } });
    if (!existing) throw new Error('Course not found');

    const { companyId: _companyId, ...rest } = data;

    return prisma.course.update({
      where: { id: existing.id },
      data: {
        ...rest,
        categoryId: data.categoryId === '' ? null : data.categoryId,
        instructorId: data.instructorId === '' ? null : data.instructorId,
      },
    });
  }

  static async deleteCourse(id: string, companyId: string) {
    const existing = await prisma.course.findFirst({ where: { id, companyId } });
    if (!existing) throw new Error('Course not found');

    return prisma.course.delete({
      where: { id: existing.id },
    });
  }

  // Modules & Lessons
  static async addModule(data: { courseId: string; title: string; description?: string; order?: number }) {
    const currentCount = await prisma.courseModule.count({ where: { courseId: data.courseId } });
    return prisma.courseModule.create({
      data: {
        courseId: data.courseId,
        title: data.title,
        description: data.description,
        order: data.order ?? currentCount,
      },
    });
  }

  static async updateModule(id: string, data: { title?: string; description?: string; order?: number }) {
    return prisma.courseModule.update({
      where: { id },
      data,
    });
  }

  static async deleteModule(id: string) {
    return prisma.courseModule.delete({
      where: { id },
    });
  }

  static async addLesson(data: {
    moduleId: string;
    title: string;
    type: LessonType;
    content?: any;
    duration?: number;
    order?: number;
  }) {
    const currentCount = await prisma.lesson.count({ where: { moduleId: data.moduleId } });
    return prisma.lesson.create({
      data: {
        moduleId: data.moduleId,
        title: data.title,
        type: data.type,
        content: data.content ?? {},
        duration: data.duration,
        order: data.order ?? currentCount,
      },
    });
  }

  static async updateLesson(
    id: string,
    data: {
      title?: string;
      type?: LessonType;
      content?: any;
      duration?: number;
      order?: number;
    }
  ) {
    return prisma.lesson.update({
      where: { id },
      data,
    });
  }

  static async deleteLesson(id: string) {
    return prisma.lesson.delete({
      where: { id },
    });
  }

  // Categories
  static async getCategories(companyId: string) {
    return prisma.courseCategory.findMany({
      where: { companyId },
      include: {
        _count: {
          select: { courses: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  static async createCategory(data: { companyId: string; name: string; slug: string }) {
    return prisma.courseCategory.create({
      data,
    });
  }
}
