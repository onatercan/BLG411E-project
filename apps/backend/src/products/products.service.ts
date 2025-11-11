import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Review } from '../entities/review.entity';
import { Seller } from '../entities/seller.entity';
import { User } from '../entities/user.entity';
import {
  CreateProductDto,
  CreateReviewDto,
  CreateSellerDto,
} from './products.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
    @InjectRepository(Seller)
    private sellerRepository: Repository<Seller>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private dataSource: DataSource,
  ) {}

  async findAll(
    category?: string,
    limit: number = 20,
    offset: number = 0,
  ): Promise<Product[]> {
    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.seller', 'seller')
      .orderBy('product.createdAt', 'DESC')
      .take(limit)
      .skip(offset);

    if (category) {
      query.where('product.category = :category', { category });
    }

    const products = await query.getMany();
    
    // Convert simple-array string to array
    return products.map(product => {
      if (product) {
        const p = product as any;
        if (typeof p.images === 'string') {
          p.images = p.images ? p.images.split(',') : [];
        }
        if (typeof p.tags === 'string') {
          p.tags = p.tags ? p.tags.split(',') : [];
        }
      }
      return product;
    });
  }

  async findOne(id: string): Promise<Product | null> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['seller'],
    });
    
    if (product) {
      const p = product as any;
      if (typeof p.images === 'string') {
        p.images = p.images ? p.images.split(',') : [];
      }
      if (typeof p.tags === 'string') {
        p.tags = p.tags ? p.tags.split(',') : [];
      }
    }
    
    return product;
  }

  async findOneWithReviews(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['seller', 'reviews', 'reviews.user'],
      order: {
        reviews: {
          createdAt: 'DESC',
        },
      },
    });

    if (product) {
      const p = product as any;
      if (typeof p.images === 'string') {
        p.images = p.images ? p.images.split(',') : [];
      }
      if (typeof p.tags === 'string') {
        p.tags = p.tags ? p.tags.split(',') : [];
      }
    }

    return product;
  }

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const seller = await this.sellerRepository.findOne({
      where: { id: createProductDto.sellerId },
    });

    if (!seller) {
      throw new NotFoundException('Seller not found');
    }

    const product = this.productRepository.create({
      ...createProductDto,
      images: createProductDto.images || [],
    });
    
    return this.productRepository.save(product);
  }

  async createSeller(createSellerDto: CreateSellerDto): Promise<Seller> {
    const seller = this.sellerRepository.create(createSellerDto);
    return this.sellerRepository.save(seller);
  }

  async createReview(
    productId: string,
    userId: string,
    createReviewDto: CreateReviewDto,
  ): Promise<Review> {
    const product = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if user already reviewed this product
    const existingReview = await this.reviewRepository.findOne({
      where: { productId, userId },
    });

    if (existingReview) {
      throw new Error('User has already reviewed this product');
    }

    // Use transaction to update review and product statistics
    return this.dataSource.transaction(async (manager) => {
      const review = manager.create(Review, {
        ...createReviewDto,
        productId,
        userId,
      });

      const savedReview = await manager.save(review);

      // Recalculate product average rating and total reviews
      const reviews = await manager.find(Review, {
        where: { productId },
      });

      const averageRating =
        reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      const totalReviews = reviews.length;

      await manager.update(
        Product,
        { id: productId },
        {
          averageRating: Math.round(averageRating * 100) / 100,
          totalReviews,
        },
      );

      // Update seller statistics
      const sellerReviews = await manager.find(Review, {
        where: { product: { sellerId: product.sellerId } },
        relations: ['product'],
      });

      const sellerRating =
        sellerReviews.reduce((sum, r) => sum + r.rating, 0) /
        sellerReviews.length;
      const sellerTotalReviews = sellerReviews.length;

      await manager.update(
        Seller,
        { id: product.sellerId },
        {
          rating: Math.round(sellerRating * 100) / 100,
          totalReviews: sellerTotalReviews,
        },
      );

      return savedReview;
    });
  }

  async getReviews(productId: string): Promise<Review[]> {
    return this.reviewRepository.find({
      where: { productId },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async getRecommendedProducts(productId: string, limit: number = 4): Promise<Product[]> {
    // First, get the current product to find its category
    const currentProduct = await this.productRepository.findOne({
      where: { id: productId },
    });

    if (!currentProduct) {
      throw new NotFoundException('Product not found');
    }

    // Get products from the same category, excluding the current product
    const recommended = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.seller', 'seller')
      .where('product.category = :category', { category: currentProduct.category })
      .andWhere('product.id != :productId', { productId })
      .orderBy('product.averageRating', 'DESC')
      .addOrderBy('product.totalReviews', 'DESC')
      .take(limit)
      .getMany();

    // Convert simple-array string to array
    return recommended.map(product => {
      if (product) {
        const p = product as any;
        if (typeof p.images === 'string') {
          p.images = p.images ? p.images.split(',') : [];
        }
        if (typeof p.tags === 'string') {
          p.tags = p.tags ? p.tags.split(',') : [];
        }
      }
      return product;
    });
  }
}

