import { z } from 'zod';

export const createBrandSchema = z.object({
  name: z.string()
    .min(2, 'Brand name must be at least 2 characters')
    .max(100, 'Brand name cannot exceed 100 characters')
    .trim(),
  description: z.string()
    .max(1000, 'Description cannot exceed 1000 characters')
    .trim()
    .optional(),
  country: z.string()
    .trim()
    .optional(),
  website: z.string()
    .url('Invalid website URL')
    .trim()
    .optional()
    .or(z.literal('')),
  isActive: z.union([z.boolean(), z.string()])
    .transform(val => {
      if (typeof val === 'string') {
        return val === 'true';
      }
      return val;
    })
    .optional()
    .default(true)
});

export const updateBrandSchema = z.object({
  name: z.string()
    .min(2, 'Brand name must be at least 2 characters')
    .max(100, 'Brand name cannot exceed 100 characters')
    .trim()
    .optional(),
  description: z.string()
    .max(1000, 'Description cannot exceed 1000 characters')
    .trim()
    .optional(),
  country: z.string()
    .trim()
    .optional(),
  website: z.string()
    .url('Invalid website URL')
    .trim()
    .optional()
    .or(z.literal('')),
  isActive: z.union([z.boolean(), z.string()])
    .transform(val => {
      if (typeof val === 'string') {
        return val === 'true';
      }
      return val;
    })
    .optional()
});