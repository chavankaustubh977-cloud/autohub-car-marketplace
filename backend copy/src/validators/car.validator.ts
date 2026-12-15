import { z } from 'zod';

const imageInputSchema = z.union([
  z.string().min(1),
  z.object({
    imageUrl: z.string().min(1),
    publicId: z.string().optional().default(''),
    isPrimary: z.boolean().optional().default(false),
  }),
]);

export const createCarSchema = z
  .object({
    brand: z.string().trim().min(1, 'Brand is required').max(60),
    model: z.string().trim().min(1, 'Model is required').max(60),
    variant: z.string().trim().min(1, 'Variant is required').max(100),
    manufacturingYear: z.coerce.number().int().min(1995).max(2027).optional(),
    year: z.coerce.number().int().min(1995).max(2027).optional(),
    price: z.coerce.number().int().min(50000, 'Price must be at least ₹50,000'),
    kilometresDriven: z.coerce.number().int().min(0).optional(),
    kmDriven: z.coerce.number().int().min(0).optional(),
    fuelType: z.string().trim().min(1, 'Fuel type is required'),
    transmission: z.string().trim().min(1, 'Transmission is required'),
    bodyType: z.string().trim().optional().default('SUV'),
    ownership: z.string().trim().min(1, 'Ownership is required'),
    location: z.string().trim().min(1, 'Location is required'),
    registrationNumber: z.string().trim().max(30).optional().nullable(),
    color: z.string().trim().optional().default('White'),
    engineCc: z.coerce.number().int().min(400).max(8000).optional().default(1498),
    powerBhp: z.coerce.number().int().min(20).max(1500).optional().default(115),
    seats: z.coerce.number().int().min(2).max(12).optional().default(5),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(4000),
    features: z.array(z.string().trim()).optional().default([]),
    images: z.array(imageInputSchema).optional(),
    carImages: z.array(imageInputSchema).optional(),
    sellerName: z.string().trim().optional(),
    sellerPhone: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.manufacturingYear === undefined && data.year === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['manufacturingYear'],
        message: 'Manufacturing year is required',
      });
    }
    if (data.kilometresDriven === undefined && data.kmDriven === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['kilometresDriven'],
        message: 'Kilometres driven is required',
      });
    }
    const imgs = data.carImages?.length ? data.carImages : data.images;
    if (!imgs || imgs.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['images'],
        message: 'At least one vehicle image is required',
      });
    }
  });

export const updateCarSchema = z.object({
  brand: z.string().trim().min(1).max(60).optional(),
  model: z.string().trim().min(1).max(60).optional(),
  variant: z.string().trim().min(1).max(100).optional(),
  manufacturingYear: z.coerce.number().int().min(1995).max(2027).optional(),
  year: z.coerce.number().int().min(1995).max(2027).optional(),
  price: z.coerce.number().int().min(50000).optional(),
  kilometresDriven: z.coerce.number().int().min(0).optional(),
  kmDriven: z.coerce.number().int().min(0).optional(),
  fuelType: z.string().trim().optional(),
  transmission: z.string().trim().optional(),
  bodyType: z.string().trim().optional(),
  ownership: z.string().trim().optional(),
  location: z.string().trim().optional(),
  registrationNumber: z.string().trim().max(30).optional().nullable(),
  color: z.string().trim().optional(),
  description: z.string().trim().min(10).max(4000).optional(),
  features: z.array(z.string().trim()).optional(),
  images: z.array(imageInputSchema).optional(),
  carImages: z.array(imageInputSchema).optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'SOLD', 'ARCHIVED']).optional(),
});

export const carQuerySchema = z.object({
  search: z.string().trim().optional(),
  brand: z.string().trim().optional(),
  model: z.string().trim().optional(),
  minPrice: z.coerce.number().int().min(0).optional(),
  maxPrice: z.coerce.number().int().min(0).optional(),
  minYear: z.coerce.number().int().min(1990).optional(),
  maxYear: z.coerce.number().int().max(2030).optional(),
  fuelType: z.string().trim().optional(),
  transmission: z.string().trim().optional(),
  location: z.string().trim().optional(),
  maxKilometres: z.coerce.number().int().min(0).optional(),
  maxKm: z.coerce.number().int().min(0).optional(),
  ownership: z.string().trim().optional(),
  bodyType: z.string().trim().optional(),
  featured: z.string().optional(),
  sortBy: z.enum(['price', 'manufacturingYear', 'kilometresDriven', 'createdAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  sort: z.enum(['recent', 'price_asc', 'price_desc', 'km_asc', 'year_desc']).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});

