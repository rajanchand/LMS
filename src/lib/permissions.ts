import { Role } from '@/generated/prisma/enums';

export type UserSession = {
  id: string;
  email: string;
  name: string;
  role: Role;
  companyId: string;
  departmentId?: string | null;
  teamId?: string | null;
  avatar?: string | null;
  employeeId?: string | null;
};

export const ROLE_HIERARCHY: Record<Role, number> = {
  SUPER_ADMIN: 5,
  COMPANY_ADMIN: 4,
  MANAGER: 3,
  TRAINER: 2,
  EMPLOYEE: 1,
};

export function isSuperAdmin(user?: UserSession | null): boolean {
  return user?.role === Role.SUPER_ADMIN;
}

export function isCompanyAdmin(user?: UserSession | null): boolean {
  return user?.role === Role.SUPER_ADMIN || user?.role === Role.COMPANY_ADMIN;
}

export function isManager(user?: UserSession | null): boolean {
  return (
    user?.role === Role.SUPER_ADMIN ||
    user?.role === Role.COMPANY_ADMIN ||
    user?.role === Role.MANAGER
  );
}

export function isTrainer(user?: UserSession | null): boolean {
  return (
    user?.role === Role.SUPER_ADMIN ||
    user?.role === Role.COMPANY_ADMIN ||
    user?.role === Role.TRAINER
  );
}

export function canManageCompany(user?: UserSession | null): boolean {
  return isSuperAdmin(user);
}

export function canManageUsers(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canManageDepartments(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canManageCourses(user?: UserSession | null): boolean {
  return isCompanyAdmin(user) || isTrainer(user);
}

export function canManageLearningPaths(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canManageAutomations(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canViewReports(user?: UserSession | null): boolean {
  return isManager(user) || isTrainer(user);
}

export function canManageCertificates(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canManageSettings(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canViewAuditLogs(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

export function canAssignTraining(user?: UserSession | null): boolean {
  return isManager(user);
}

export function canManageCategories(user?: UserSession | null): boolean {
  return isCompanyAdmin(user);
}

/**
 * Checks if a user (manager/supervisor) can manage a specific employee.
 * SuperAdmin/CompanyAdmin can manage anyone.
 * Manager can manage direct reports (managerId === user.id)
 * and employees in the same department if they are the department supervisor.
 */
export function canManageEmployee(
  currentUser: UserSession,
  targetUserId: string,
  targetDepartmentId?: string | null,
  targetManagerId?: string | null,
): boolean {
  // SuperAdmin/CompanyAdmin can manage anyone
  if (isCompanyAdmin(currentUser)) return true;

  // Manager can manage their direct reports
  if (currentUser.role === Role.MANAGER && targetManagerId === currentUser.id) return true;

  // Manager can manage employees in the same department
  if (
    currentUser.role === Role.MANAGER &&
    currentUser.departmentId &&
    currentUser.departmentId === targetDepartmentId
  ) {
    return true;
  }

  return false;
}

/**
 * Returns true if the user has department-scoped admin access.
 * Used to restrict managers to see only their department staff.
 */
export function isDepartmentScopedManager(user?: UserSession | null): boolean {
  return user?.role === Role.MANAGER && !!user?.departmentId;
}

/**
 * Whether the actor may assign the given role to another user.
 * Only SUPER_ADMIN can assign SUPER_ADMIN.
 * Only company admins (SUPER_ADMIN / COMPANY_ADMIN) can assign other roles.
 */
export function canAssignRole(actor: UserSession, role: Role): boolean {
  if (role === Role.SUPER_ADMIN) {
    return actor.role === Role.SUPER_ADMIN;
  }
  return isCompanyAdmin(actor);
}
