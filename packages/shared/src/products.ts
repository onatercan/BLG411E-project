import { z } from 'zod';

// Seller schemas
export const SellerSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  email: z.string().email(),
  rating: z.number().min(0).max(5),
  description: z.string().nullable(),
  totalReviews: z.number().int().min(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Seller = z.infer<typeof SellerSchema>;

// Product schemas
export const ProductSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  shortDescription: z.string().nullable().optional(),
  description: z.string(),
  price: z.number().positive(),
  salePrice: z.number().positive().nullable().optional(),
  images: z.array(z.string()),
  category: z.string().nullable(),
  tags: z.array(z.string()).optional(),
  specifications: z.record(z.string(), z.string()).nullable().optional(),
  stock: z.number().int().min(0),
  shippingInfo: z.string().nullable().optional(),
  estimatedDeliveryDays: z.number().int().nullable().optional(),
  averageRating: z.number().min(0).max(5),
  totalReviews: z.number().int().min(0),
  seller: SellerSchema,
  sellerId: z.string().uuid(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Product = z.infer<typeof ProductSchema>;

// Review schemas
export const ReviewSchema = z.object({
  id: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable(),
  productId: z.string().uuid(),
  userId: z.string().uuid(),
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
  }),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Review = z.infer<typeof ReviewSchema>;

// Request DTOs
export const CreateProductRequestSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().positive(),
  images: z.array(z.string()).optional().default([]),
  category: z.string().nullable().optional(),
  stock: z.number().int().min(0).default(0),
  sellerId: z.string().uuid(),
});

export const CreateReviewRequestSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable().optional(),
});

export const CreateSellerRequestSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  description: z.string().nullable().optional(),
});

// Response types
export type CreateProductRequest = z.infer<typeof CreateProductRequestSchema>;
export type CreateReviewRequest = z.infer<typeof CreateReviewRequestSchema>;
export type CreateSellerRequest = z.infer<typeof CreateSellerRequestSchema>;

// Product with reviews response
export const ProductWithReviewsSchema = ProductSchema.extend({
  reviews: z.array(ReviewSchema).optional(),
});

export type ProductWithReviews = z.infer<typeof ProductWithReviewsSchema>;

