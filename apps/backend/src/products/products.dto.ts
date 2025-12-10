import { createZodDto } from 'nestjs-zod';
import {
  CreateProductRequestSchema,
  UpdateProductRequestSchema,
  CreateReviewRequestSchema,
  CreateSellerRequestSchema,
} from '@shared/products';

export class CreateProductDto extends createZodDto(
  CreateProductRequestSchema,
) {}

export class UpdateProductDto extends createZodDto(
  UpdateProductRequestSchema,
) {}

export class CreateReviewDto extends createZodDto(CreateReviewRequestSchema) {}

export class CreateSellerDto extends createZodDto(CreateSellerRequestSchema) {}
