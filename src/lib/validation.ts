import { z } from 'zod';
import { Role, EmploymentStatus } from '@/generated/prisma/enums';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters');

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: passwordSchema,
});

const roleValues = [
  Role.SUPER_ADMIN,
  Role.COMPANY_ADMIN,
  Role.MANAGER,
  Role.TRAINER,
  Role.EMPLOYEE,
] as const;

const employmentStatusValues = [
  EmploymentStatus.ACTIVE,
  EmploymentStatus.INACTIVE,
  EmploymentStatus.SUSPENDED,
] as const;

export const createEmployeeSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: passwordSchema.optional(),
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  phone: z.string().max(30).optional(),
  jobTitle: z.string().max(120).optional(),
  employeeId: z.string().max(50).optional(),
  role: z.enum(roleValues).optional(),
  departmentId: z.string().optional(),
  teamId: z.string().optional(),
  locationId: z.string().optional(),
  managerId: z.string().optional(),
  employmentStatus: z.enum(employmentStatusValues).optional(),
});

export const changePasswordSchema = z.object({
  newPassword: passwordSchema,
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
