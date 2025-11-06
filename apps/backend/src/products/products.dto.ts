import { createZodDto } from 'nestjs-zod';
import {
  CreateProductRequestSchema,
  CreateReviewRequestSchema,
  CreateSellerRequestSchema,
} from '@shared/products';

export class CreateProductDto extends createZodDto(
  CreateProductRequestSchema,
) {}

export class CreateReviewDto extends createZodDto(CreateReviewRequestSchema) {}

export class CreateSellerDto extends createZodDto(CreateSellerRequestSchema) {}

