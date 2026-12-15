import { z } from 'zod';

export const rejectCarSchema = z
  .object({
    reason: z.string().trim().optional(),
    rejectionReason: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    const msg = data.reason || data.rejectionReason || '';
    if (msg.length < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['rejectionReason'],
        message: 'Rejection reason must be at least 5 characters',
      });
    }
  });

export const adminCarStatusSchema = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SOLD', 'ARCHIVED']).optional(),
  featured: z.boolean().optional(),
  rejectionReason: z.string().trim().optional(),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(['USER', 'ADMIN']).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
});

export const createReportSchema = z.object({
  carId: z.string().min(1, 'Vehicle ID is required'),
  reason: z.string().trim().min(3, 'Reason is required').max(160),
  description: z.string().trim().max(1500).optional(),
  details: z.string().trim().max(1500).optional(),
});

export const updateReportSchema = z.object({
  status: z.enum(['OPEN', 'RESOLVED', 'DISMISSED']),
});

