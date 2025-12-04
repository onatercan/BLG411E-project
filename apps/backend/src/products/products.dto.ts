import { createZodDto } from 'nestjs-zod';
import {
  CreateProductRequestSchema,
  CreateReviewRequestSchema,
  CreateSellerRequestSchema,
} from '@shared/products';
import { z } from 'zod';

export class CreateProductDto extends createZodDto(
  CreateProductRequestSchema,
) {}

export class CreateReviewDto extends createZodDto(CreateReviewRequestSchema) {}

export class CreateSellerDto extends createZodDto(CreateSellerRequestSchema) {}

// GetProducts DTO Schema
export const GetProductsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20).optional(),
  search: z.string().optional(),
  category: z.string().optional(), // Comma-separated categories
  brand: z.string().optional(), // Comma-separated brands (from specifications.Brand)
  seller: z.string().optional(), // Comma-separated sellers (from seller.name)
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStock: z.coerce.boolean().optional(),
  discountOnly: z.coerce.boolean().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(['price_asc', 'price_desc', 'newest', 'popular', 'discount', 'az', 'za']).optional(),
  attributes: z.string().optional(), // JSON string for size, color, material filters
});

export class GetProductsDto extends createZodDto(GetProductsQuerySchema) {}

