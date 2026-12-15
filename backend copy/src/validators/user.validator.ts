import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  phone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^[+]?[\d\s()-]{7,18}$/.test(v), 'Invalid phone number')
    .optional(),
  city: z.string().trim().max(80).optional(),
  profileImage: z.string().url().optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

