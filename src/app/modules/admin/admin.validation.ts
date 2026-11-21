import { UserRole, UserStatus } from '@prisma/client';
import { z } from 'zod';

const updateUserStatusValidationSchema = z.object({
  status: z.nativeEnum(UserStatus, { required_error: 'Status is required' }),
});

const updateUserRoleValidationSchema = z.object({
  role: z.nativeEnum(UserRole, { required_error: 'Role is required' }),
});

export const AdminValidation = {
  updateUserStatusValidationSchema,
  updateUserRoleValidationSchema,
};
