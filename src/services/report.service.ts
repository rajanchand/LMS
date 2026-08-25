import { prisma } from '@/lib/prisma';
import { EnrollmentStatus } from '@/generated/prisma/enums';

export class ReportService {
  static async getAdminDashboardKPIs(companyId: string) {
    const [
      totalEmployees,
      activeCourses,
      totalEnrollments,
      completedEnrollments,
      overdueEnrollments,
      totalCertificates,
      recentAutomations,
    ] = await Promise.all([
      prisma.user.count({
        where: { companyId, deletedAt: null, employmentStatus: 'ACTIVE' },
      }),
      prisma.course.count({
        where: { companyId, status: 'ACTIVE' },
      }),
      prisma.courseEnrollment.count({
        where: { user: { companyId } },
      }),
      prisma.courseEnrollment.count({
        where: { user: { companyId }, status: EnrollmentStatus.COMPLETED },
      }),
      prisma.courseEnrollment.count({
        where: {
          user: { companyId },
          status: { not: EnrollmentStatus.COMPLETED },
          dueDate: { lt: new Date() },
        },
      }),
      prisma.certificate.count({
        where: { companyId, revokedAt: null },
      }),
      prisma.automationRun.count({
        where: { automation: { companyId } },
      }),
    ]);

    const completionRate =
      totalEnrollments > 0 ? Math.round((completedEnrollments / totalEnrollments) * 100) : 0;
    const complianceRate =
      totalEmployees > 0
        ? Math.max(0, Math.round(((totalEmployees - overdueEnrollments) / totalEmployees) * 100))
        : 100;

    return {
      totalEmployees,
      activeCourses,
      totalEnrollments,
      completedEnrollments,
      overdueEnrollments,
      totalCertificates,
      completionRate,
      complianceRate,
      recentAutomations,
    };
  }

  static async getDepartmentComplianceStats(companyId: string) {
    const departments = await prisma.department.findMany({
      where: { companyId },
      include: {
        users: {
          where: { deletedAt: null, employmentStatus: 'ACTIVE' },
          include: {
            enrollments: true,
          },
        },
      },
    });

    const now = new Date();

    return departments.map((dept) => {
      const users = dept.users;
      let totalMandatoryOrAssigned = 0;
      let completed = 0;
      let overdue = 0;

      for (const u of users) {
        for (const enr of u.enrollments) {
          totalMandatoryOrAssigned++;
          if (enr.status === EnrollmentStatus.COMPLETED) {
            completed++;
          } else if (enr.dueDate && enr.dueDate < now) {
            overdue++;
          }
        }
      }

      const rate =
        totalMandatoryOrAssigned > 0
          ? Math.round((completed / totalMandatoryOrAssigned) * 100)
          : 100;

      return {
        id: dept.id,
        name: dept.name,
        employeeCount: users.length,
        totalEnrollments: totalMandatoryOrAssigned,
        completed,
        overdue,
        complianceRate: rate,
      };
    });
  }

  static async getEmployeeComplianceList(companyId: string) {
    const users = await prisma.user.findMany({
      where: { companyId, deletedAt: null, employmentStatus: 'ACTIVE' },
      include: {
        department: true,
        manager: { select: { firstName: true, lastName: true } },
        enrollments: {
          include: { course: true },
        },
      },
      orderBy: { firstName: 'asc' },
    });

    const now = new Date();
    const soon = new Date();
    soon.setDate(soon.getDate() + 7); // 7 days ahead

    return users.map((user) => {
      let totalCourses = user.enrollments.length;
      let completed = 0;
      let overdue = 0;
      let atRisk = 0;

      for (const enr of user.enrollments) {
        if (enr.status === EnrollmentStatus.COMPLETED) {
          completed++;
        } else if (enr.dueDate && enr.dueDate < now) {
          overdue++;
        } else if (enr.dueDate && enr.dueDate <= soon) {
          atRisk++;
        }
      }

      let status: 'COMPLIANT' | 'AT_RISK' | 'NON_COMPLIANT' = 'COMPLIANT';
      if (overdue > 0) {
        status = 'NON_COMPLIANT';
      } else if (atRisk > 0) {
        status = 'AT_RISK';
      }

      return {
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        email: user.email,
        department: user.department?.name || 'Unassigned',
        manager: user.manager ? `${user.manager.firstName} ${user.manager.lastName}` : 'None',
        totalCourses,
        completed,
        overdue,
        atRisk,
        status,
      };
    });
  }

  static async getManagerTeamStats(managerId: string) {
    const manager = await prisma.user.findUnique({ where: { id: managerId } });

    const whereCondition: any = {
      deletedAt: null,
      employmentStatus: 'ACTIVE',
      id: { not: managerId },
      OR: [{ managerId }],
    };

    if (manager?.departmentId) {
      whereCondition.OR.push({ departmentId: manager.departmentId });
    }

    const teamMembers = await prisma.user.findMany({
      where: whereCondition,
      include: {
        department: true,
        enrollments: {
          include: { course: true },
        },
        certificates: true,
      },
    });

    const now = new Date();
    let totalAssigned = 0;
    let completed = 0;
    let overdue = 0;

    const membersWithProgress = teamMembers.map((m) => {
      const total = m.enrollments.length;
      let mCompleted = 0;
      let mOverdue = 0;

      for (const enr of m.enrollments) {
        totalAssigned++;
        if (enr.status === EnrollmentStatus.COMPLETED) {
          completed++;
          mCompleted++;
        } else if (enr.dueDate && enr.dueDate < now) {
          overdue++;
          mOverdue++;
        }
      }

      const progress = total > 0 ? Math.round((mCompleted / total) * 100) : 100;

      return {
        id: m.id,
        name: `${m.firstName} ${m.lastName}`,
        email: m.email,
        jobTitle: m.jobTitle || 'Employee',
        department: m.department?.name || 'General',
        totalCourses: total,
        completedCourses: mCompleted,
        overdueCourses: mOverdue,
        certificatesEarned: m.certificates.length,
        progress,
      };
    });

    const teamCompletionRate =
      totalAssigned > 0 ? Math.round((completed / totalAssigned) * 100) : 100;

    return {
      teamSize: teamMembers.length,
      totalAssigned,
      completed,
      overdue,
      teamCompletionRate,
      members: membersWithProgress,
    };
  }

  static generateCsv(data: Record<string, any>[], headers?: { key: string; label: string }[]) {
    if (!data.length) return '';

    const cols = headers || Object.keys(data[0]).map((k) => ({ key: k, label: k }));
    const headerRow = cols.map((c) => `"${c.label}"`).join(',');

    const rows = data.map((item) =>
      cols
        .map((c) => {
          const val = item[c.key] ?? '';
          const str = String(val).replace(/"/g, '""');
          return `"${str}"`;
        })
        .join(',')
    );

    return [headerRow, ...rows].join('\n');
  }
}
