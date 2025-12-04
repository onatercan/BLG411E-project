import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Request,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ProductsService } from './products.service';
import { AuthService } from '../auth/auth.service';
import {
  CreateProductDto,
  CreateReviewDto,
  CreateSellerDto,
  GetProductsDto,
} from './products.dto';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly authService: AuthService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all products with filtering, sorting, and pagination' })
  @ApiResponse({ status: 200, description: 'List of products with pagination metadata' })
  async findAll(@Query() query: GetProductsDto) {
    const result = await this.productsService.findAllWithFilters(query);
    return result;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by ID' })
  @ApiResponse({ status: 200, description: 'Product details' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findOne(@Param('id') id: string) {
    const product = await this.productsService.findOneWithReviews(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return { product };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new product' })
  @ApiResponse({ status: 201, description: 'Product created' })
  async create(@Body() createProductDto: CreateProductDto) {
    const product = await this.productsService.create(createProductDto);
    return { product };
  }

  @Post(':id/reviews')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a review for a product' })
  @ApiResponse({ status: 201, description: 'Review created' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createReview(
    @Param('id') productId: string,
    @Body() createReviewDto: CreateReviewDto,
    @Request() req: any,
  ) {
    const sessionToken = req.cookies?.session;
    if (!sessionToken) {
      throw new UnauthorizedException('User not authenticated');
    }

    const user = await this.authService.validateSession(sessionToken);
    if (!user) {
      throw new UnauthorizedException('Invalid session');
    }

    const review = await this.productsService.createReview(
      productId,
      user.id,
      createReviewDto,
    );
    return { review };
  }

  @Get(':id/reviews')
  @ApiOperation({ summary: 'Get reviews for a product' })
  @ApiResponse({ status: 200, description: 'List of reviews' })
  async getReviews(@Param('id') id: string) {
    const reviews = await this.productsService.getReviews(id);
    return { reviews };
  }

  @Get(':id/recommendations')
  @ApiOperation({ summary: 'Get recommended products' })
  @ApiResponse({ status: 200, description: 'List of recommended products' })
  async getRecommendations(
    @Param('id') productId: string,
    @Query('limit') limit?: string,
  ) {
    const products = await this.productsService.getRecommendedProducts(
      productId,
      limit ? parseInt(limit, 10) : undefined,
    );
    return { products };
  }
}

@ApiTags('sellers')
@Controller('sellers')
export class SellersController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new seller' })
  @ApiResponse({ status: 201, description: 'Seller created' })
  async create(@Body() createSellerDto: CreateSellerDto) {
    const seller = await this.productsService.createSeller(createSellerDto);
    return { seller };
  }
}

