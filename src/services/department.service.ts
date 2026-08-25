import { prisma } from '@/lib/prisma';

export class DepartmentService {
  static async getDepartments(companyId: string) {
    return prisma.department.findMany({
      where: { companyId },
      include: {
        teams: true,
        _count: {
          select: {
            users: {
              where: { deletedAt: null },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  static async getDepartmentById(id: string, companyId: string) {
    return prisma.department.findFirst({
      where: { id, companyId },
      include: {
        teams: true,
        users: {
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
      },
    });
  }

  static async createDepartment(data: { companyId: string; name: string; description?: string }) {
    return prisma.department.create({
      data: {
        companyId: data.companyId,
        name: data.name,
        description: data.description,
      },
    });
  }

  static async updateDepartment(id: string, companyId: string, data: { name?: string; description?: string }) {
    return prisma.department.update({
      where: { id },
      data,
    });
  }

  static async deleteDepartment(id: string, companyId: string) {
    return prisma.department.delete({
      where: { id },
    });
  }

  static async createTeam(data: { departmentId: string; name: string }) {
    return prisma.team.create({
      data: {
        departmentId: data.departmentId,
        name: data.name,
      },
    });
  }

  static async updateTeam(id: string, name: string) {
    return prisma.team.update({
      where: { id },
      data: { name },
    });
  }

  static async deleteTeam(id: string) {
    return prisma.team.delete({
      where: { id },
    });
  }

  static async getLocations(companyId: string) {
    return prisma.location.findMany({
      where: { companyId },
      include: {
        _count: {
          select: {
            users: {
              where: { deletedAt: null },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  static async createLocation(data: { companyId: string; name: string; address?: string }) {
    return prisma.location.create({
      data,
    });
  }

  static async deleteLocation(id: string, companyId: string) {
    return prisma.location.delete({
      where: { id },
    });
  }
}
