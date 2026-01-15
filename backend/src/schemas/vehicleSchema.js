import { z } from 'zod';
import mongoose from 'mongoose';

const currentYear = new Date().getFullYear();

export const createVehicleSchema = z.object({
  brand: z.string()
    .refine((val) => mongoose.Types.ObjectId.isValid(val), {
      message: 'Invalid brand ID'
    }),
  model: z.string()
    .min(2, 'Model name must be at least 2 characters')
    .max(100, 'Model name cannot exceed 100 characters')
    .trim(),
  year: z.union([z.number(), z.string()])
    .transform(val => typeof val === 'string' ? parseInt(val) : val)
    .refine(val => val >= 1900 && val <= currentYear + 1, {
      message: 'Invalid year'
    }),
  type: z.enum(['SUV', 'SEDAN', 'HATCHBACK', 'COUPE', 'CONVERTIBLE', 'TRUCK', 'VAN', 'WAGON', 'OTHER']),
  fuelType: z.enum(['PETROL', 'DIESEL', 'ELECTRIC', 'HYBRID', 'CNG', 'LPG']),
  transmission: z.enum(['MANUAL', 'AUTOMATIC', 'CVT', 'DCT']),
  price: z.union([z.number(), z.string()])
    .transform(val => typeof val === 'string' ? parseFloat(val) : val)
    .refine(val => val > 0, {
      message: 'Price must be positive'
    }),
  description: z.string()
    .max(2000, 'Description cannot exceed 2000 characters')
    .trim()
    .optional(),
  specifications: z.object({
    engine: z.string().optional(),
    power: z.string().optional(),
    torque: z.string().optional(),
    mileage: z.string().optional(),
    seatingCapacity: z.union([z.number(), z.string()])
      .transform(val => typeof val === 'string' ? parseInt(val) : val)
      .optional(),
    fuelTankCapacity: z.string().optional(),
    bootSpace: z.string().optional()
  }).optional(),
  colors: z.array(z.string().trim()).optional(),
  stockQuantity: z.union([z.number(), z.string()])
    .transform(val => typeof val === 'string' ? parseInt(val) : val)
    .refine(val => val >= 0, {
      message: 'Stock quantity cannot be negative'
    })
    .optional()
    .default(0),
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

export const updateVehicleSchema = createVehicleSchema.partial();