import { z } from 'zod';

export const createEnquirySchema = z
  .object({
    carId: z.string().min(1, 'Vehicle ID is required'),
    message: z.string().trim().min(5, 'Please enter a short message (at least 5 characters)').max(1500),
    contactPhone: z.string().trim().optional(),
    buyerPhone: z.string().trim().optional(),
    buyerName: z.string().trim().max(80).optional(),
    buyerEmail: z.string().trim().email().optional(),
  })
  .superRefine((data, ctx) => {
    const phone = data.contactPhone || data.buyerPhone || '';
    if (!/^[+]?[\d\s()-]{7,18}$/.test(phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contactPhone'],
        message: 'A valid contact phone number is required',
      });
    }
  });

export const updateEnquiryStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'CLOSED']),
});

