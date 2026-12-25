import { z } from 'zod';

export const customerSignupSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
  phone: z.string().trim().max(30).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  address: z.string().trim().max(400).optional().default(''),
  wishlistIds: z.array(z.string().trim().min(1)).optional().default([]),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
  wishlistIds: z.array(z.string().trim().min(1)).optional().default([]),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(30).optional().default(''),
  city: z.string().trim().max(80).optional().default(''),
  address: z.string().trim().max(400).optional().default(''),
});

export const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required').max(120),
  customerEmail: z.string().trim().toLowerCase().email().optional().or(z.literal('')).default(''),
  customerPhone: z.string().trim().min(7, 'Valid phone number is required').max(30),
  city: z.string().trim().min(2, 'City is required').max(80),
  address: z.string().trim().min(5, 'Delivery address is required').max(400),
  notes: z.string().trim().max(500).optional().default(''),
  paymentMethod: z.enum(['COD', 'BankTransfer', 'JazzCash', 'EasyPaisa']).optional().default('COD'),
  items: z
    .array(
      z.object({
        productId: z.string().trim().min(1),
        yards: z.coerce.number().min(0.5).max(1000),
      })
    )
    .min(1, 'Your bag is empty'),
});

export const productSchema = z.object({
  sku: z.string().trim().min(1).max(60),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(1).max(80),
  description: z.string().trim().max(2000).optional().default(''),
  pricePerYard: z.coerce.number().int().min(1),
  stockYards: z.coerce.number().min(0),
  unit: z.string().trim().min(1).max(20).optional().default('yard'),
  color: z.string().trim().max(60).optional().default(''),
  swatchKey: z.string().trim().max(60).optional().default(''),
  imageUrl: z.string().trim().max(500).optional().default(''),
  isFeatured: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
});

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled']),
});

export const settingsUpdateSchema = z.record(z.string().trim().min(1), z.any());