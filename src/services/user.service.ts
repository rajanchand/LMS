import { prisma } from '@/lib/prisma';
import { Role, EmploymentStatus, TriggerType, NotificationType } from '@/generated/prisma/enums';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { AutomationService } from './automation.service';
import { NotificationService } from './notification.service';

export interface CreateUserInput {
  companyId: string;
  email: string;
  password?: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  jobTitle?: string | null;
  employeeId?: string | null;
  role?: Role;
  departmentId?: string | null;
  teamId?: string | null;
  locationId?: string | null;
  managerId?: string | null;
  employmentStartDate?: Date | null;
  employmentStatus?: EmploymentStatus;
}

export class UserService {
  static async getUsers(params: {
    companyId: string;
    role?: Role;
    departmentId?: string;
    employmentStatus?: EmploymentStatus;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const page = params.page || 1;
    const limit = params.limit || 15;
    const skip = (page - 1) * limit;

    const where: any = {
      companyId: params.companyId,
      deletedAt: null,
    };

    if (params.role) where.role = params.role;
    if (params.departmentId) where.departmentId = params.departmentId;
    if (params.employmentStatus) where.employmentStatus = params.employmentStatus;
    if (params.search) {
      where.OR = [
        { firstName: { contains: params.search, mode: 'insensitive' } },
        { lastName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { employeeId: { contains: params.search, mode: 'insensitive' } },
        { jobTitle: { contains: params.search, mode: 'insensitive' } },
      ];
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        include: {
          department: true,
          team: true,
          location: true,
          manager: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          _count: {
            select: {
              enrollments: true,
              certificates: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, totalPages: Math.ceil(total / limit) };
  }

  static async getManagers(companyId: string) {
    return prisma.user.findMany({
      where: {
        companyId,
        deletedAt: null,
        role: { in: [Role.MANAGER, Role.COMPANY_ADMIN, Role.SUPER_ADMIN] },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        jobTitle: true,
      },
      orderBy: { firstName: 'asc' },
      take: 500,
    });
  }

  static async getUserById(id: string, companyId?: string) {
    const where: any = { id, deletedAt: null };
    if (companyId) where.companyId = companyId;

    return prisma.user.findFirst({
      where,
      include: {
        department: true,
        team: true,
        location: true,
        manager: {
          select: { id: true, firstName: true, lastName: true, email: true, jobTitle: true },
        },
        reports: {
          where: { deletedAt: null },
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            jobTitle: true,
            role: true,
            employmentStatus: true,
          },
        },
        enrollments: {
          include: {
            course: {
              include: { category: true },
            },
          },
          orderBy: { assignedAt: 'desc' },
        },
        certificates: {
          include: {
            course: true,
          },
          orderBy: { issuedAt: 'desc' },
        },
        quizAttempts: {
          include: {
            quiz: {
              include: { course: true },
            },
          },
          orderBy: { startedAt: 'desc' },
          take: 10,
        },
        learningPathEnrollments: {
          include: {
            learningPath: true,
          },
        },
      },
    });
  }

  static async createUser(data: CreateUserInput) {
    const normalizedEmail = data.email.toLowerCase().trim();

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new Error('An account with this email address already exists.');
    }

    const generatedPassword = !data.password
      ? randomBytes(12).toString('base64url').slice(0, 16)
      : undefined;
    const plainPassword = data.password || generatedPassword!;
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    const user = await prisma.user.create({
      data: {
        companyId: data.companyId,
        email: normalizedEmail,
        passwordHash,
        firstName: data.firstName.trim(),
        lastName: data.lastName.trim(),
        phone: data.phone,
        jobTitle: data.jobTitle,
        employeeId: data.employeeId,
        role: data.role || Role.EMPLOYEE,
        departmentId: data.departmentId || null,
        teamId: data.teamId || null,
        locationId: data.locationId || null,
        managerId: data.managerId || null,
        employmentStartDate: data.employmentStartDate || new Date(),
        employmentStatus: data.employmentStatus || EmploymentStatus.ACTIVE,
      },
      include: {
        department: true,
        location: true,
      },
    });

    // Welcome notification
    await NotificationService.send({
      userId: user.id,
      companyId: user.companyId,
      type: NotificationType.WELCOME,
      title: 'Welcome to Rajanodes LMS!',
      message: `Welcome aboard, ${user.firstName}! Your employee learning account is ready. Explore your assigned training and courses.`,
    });

    // Trigger EMPLOYEE_CREATED automation
    await AutomationService.evaluateAndRun({
      companyId: user.companyId,
      triggerType: TriggerType.EMPLOYEE_CREATED,
      userId: user.id,
      context: {
        department: user.department?.name || '',
        jobTitle: user.jobTitle || '',
        location: user.location?.name || '',
        employmentStatus: user.employmentStatus,
      },
    });

    return {
      user,
      temporaryPassword: generatedPassword,
    };
  }

  static async updateUser(id: string, companyId: string, data: Partial<CreateUserInput>) {
    const previous = await prisma.user.findFirst({
      where: { id, companyId, deletedAt: null },
      include: { department: true },
    });

    if (!previous) throw new Error('User not found');

    const updateData: any = { ...data };
    delete updateData.companyId;
    if (data.password) {
      updateData.passwordHash = await bcrypt.hash(data.password, 10);
      delete updateData.password;
    }
    if (data.departmentId === '') updateData.departmentId = null;
    if (data.teamId === '') updateData.teamId = null;
    if (data.locationId === '') updateData.locationId = null;
    if (data.managerId === '') updateData.managerId = null;

    const updated = await prisma.user.update({
      where: { id: previous.id },
      data: updateData,
      include: {
        department: true,
        location: true,
      },
    });

    // Check if department changed to trigger automations
    if (data.departmentId && previous.departmentId !== data.departmentId) {
      await AutomationService.evaluateAndRun({
        companyId,
        triggerType: TriggerType.EMPLOYEE_DEPARTMENT_CHANGED,
        userId: updated.id,
        context: {
          department: updated.department?.name || '',
          previousDepartment: previous.department?.name || '',
        },
      });
    }

    return updated;
  }

  static async deactivateUser(id: string, companyId: string) {
    return prisma.user.update({
      where: { id },
      data: { employmentStatus: EmploymentStatus.INACTIVE },
    });
  }

  static async reactivateUser(id: string, companyId: string) {
    const user = await prisma.user.update({
      where: { id },
      data: { employmentStatus: EmploymentStatus.ACTIVE },
      include: { department: true },
    });

    await AutomationService.evaluateAndRun({
      companyId,
      triggerType: TriggerType.EMPLOYEE_ACTIVATED,
      userId: user.id,
      context: {
        department: user.department?.name || '',
      },
    });

    return user;
  }

  static async bulkImportUsers(companyId: string, rows: Array<Record<string, string>>) {
    const results = {
      imported: 0,
      failed: 0,
      errors: [] as string[],
    };

    const departments = await prisma.department.findMany({ where: { companyId } });
    const deptMap = new Map(departments.map((d) => [d.name.toLowerCase(), d.id]));

    for (const row of rows) {
      try {
        const email = row['email'] || row['Email'];
        const firstName = row['firstName'] || row['First Name'] || row['firstname'];
        const lastName = row['lastName'] || row['Last Name'] || row['lastname'];
        const jobTitle = row['jobTitle'] || row['Job Title'] || row['title'];
        const deptName = row['department'] || row['Department'];
        const employeeId = row['employeeId'] || row['Employee ID'] || row['id'];

        if (!email || !firstName || !lastName) {
          results.failed++;
          results.errors.push(`Row missing required fields (email, firstName, lastName)`);
          continue;
        }

        const deptId = deptName ? deptMap.get(deptName.toLowerCase()) || null : null;

        await this.createUser({
          companyId,
          email,
          firstName,
          lastName,
          jobTitle,
          employeeId,
          departmentId: deptId,
          role: Role.EMPLOYEE,
        });

        results.imported++;
      } catch (err: any) {
        results.failed++;
        results.errors.push(err.message || 'Error creating user');
      }
    }

    return results;
  }
}
