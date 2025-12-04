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
    const result = await this.findAllWithFilters({
      category,
      limit,
      page: Math.floor(offset / limit) + 1,
    });
    return result.products;
  }

  async findAllWithFilters(filters: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    brand?: string;
    seller?: string;
    minPrice?: number;
    maxPrice?: number;
    inStock?: boolean;
    discountOnly?: boolean;
    rating?: number;
    sort?: 'price_asc' | 'price_desc' | 'newest' | 'popular' | 'discount' | 'az' | 'za';
    attributes?: string;
  }): Promise<{ products: Product[]; total: number; page: number; limit: number; totalPages: number }> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.seller', 'seller');

    // Search filter (name, description, tags)
    if (filters.search) {
      query.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search OR product.tags::text ILIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    // Category filter - support comma-separated values (multi-select)
    if (filters.category) {
      const categories = filters.category.includes(',') 
        ? filters.category.split(',').map(c => c.trim())
        : [filters.category.trim()];
      
      if (categories.length === 1) {
        query.andWhere('product.category = :category', { category: categories[0] });
      } else {
        query.andWhere('product.category IN (:...categories)', { categories });
      }
    }

    // Brand filter (from specifications.Brand) - support comma-separated values (multi-select)
    if (filters.brand) {
      const brands = filters.brand.includes(',') 
        ? filters.brand.split(',').map(b => b.trim())
        : [filters.brand.trim()];
      
      if (brands.length === 1) {
        query.andWhere(
          '(product.specifications->>\'Brand\' = :brand OR product.specifications->>\'brand\' = :brand OR product.specifications->>\'BRAND\' = :brand)',
          { brand: brands[0] }
        );
      } else {
        // For multiple brands, use OR conditions
        const brandConditions = brands.map((brand, index) => 
          `(product.specifications->>'Brand' = :brand${index} OR product.specifications->>'brand' = :brand${index} OR product.specifications->>'BRAND' = :brand${index})`
        ).join(' OR ');
        const brandParams: Record<string, string> = {};
        brands.forEach((brand, index) => {
          brandParams[`brand${index}`] = brand;
        });
        query.andWhere(`(${brandConditions})`, brandParams);
      }
    }

    // Seller filter (using seller name) - support comma-separated values (multi-select)
    if (filters.seller) {
      const sellers = filters.seller.includes(',') 
        ? filters.seller.split(',').map(s => s.trim())
        : [filters.seller.trim()];
      
      if (sellers.length === 1) {
        query.andWhere('seller.name ILIKE :seller', { seller: `%${sellers[0]}%` });
      } else {
        // For multiple sellers, use OR conditions
        const sellerConditions = sellers.map((seller, index) => 
          `seller.name ILIKE :seller${index}`
        ).join(' OR ');
        const sellerParams: Record<string, string> = {};
        sellers.forEach((seller, index) => {
          sellerParams[`seller${index}`] = `%${seller}%`;
        });
        query.andWhere(`(${sellerConditions})`, sellerParams);
      }
    }

    // Price range filters
    if (filters.minPrice !== undefined) {
      query.andWhere('product.price >= :minPrice', { minPrice: filters.minPrice });
    }
    if (filters.maxPrice !== undefined) {
      query.andWhere('product.price <= :maxPrice', { maxPrice: filters.maxPrice });
    }

    // Stock filter
    if (filters.inStock === true) {
      query.andWhere('product.stock > 0');
    }

    // Discount only filter
    if (filters.discountOnly === true) {
      query.andWhere('product.salePrice IS NOT NULL AND product.salePrice < product.price');
    }

    // Rating filter
    if (filters.rating !== undefined) {
      query.andWhere('product.averageRating >= :rating', { rating: filters.rating });
    }

    // Attributes filter (size, color, material from specifications JSONB)
    // Case-insensitive: check both lowercase and capitalized keys
    // Support arrays for multi-select
    if (filters.attributes) {
      try {
        const attrs = JSON.parse(filters.attributes);
        
        // Size filter - array support, and check stock > 0 for selected sizes
        // Support flexible matching: "US 8-12" contains "8", "9", "10", etc.
        if (attrs.size && Array.isArray(attrs.size) && attrs.size.length > 0) {
          // Build conditions for each selected size
          const sizeConditions: string[] = [];
          const sizeParams: Record<string, any> = {};
          
          attrs.size.forEach((size: string, index: number) => {
            const sizeNum = parseFloat(size);
            const sizeKey = `size${index}`;
            
            // Exact match conditions
            sizeConditions.push(`(
              product.specifications->>'size' = :${sizeKey} OR 
              product.specifications->>'Size' = :${sizeKey} OR 
              product.specifications->>'SIZE' = :${sizeKey}
            )`);
            sizeParams[sizeKey] = size;
            
            // Range matching: check if size is within a range (e.g., "US 8-12" contains "10")
            // Use PostgreSQL to parse range and check if selected size is within range
            if (!isNaN(sizeNum)) {
              // Check if size string contains a range (e.g., "8-12") and if selected size is within that range
              // Extract min and max from range pattern using regex, then check if sizeNum is between them
              sizeConditions.push(`(
                (
                  (product.specifications->>'size' ~* '[0-9]+\\s*-\\s*[0-9]+' OR
                   product.specifications->>'Size' ~* '[0-9]+\\s*-\\s*[0-9]+' OR
                   product.specifications->>'SIZE' ~* '[0-9]+\\s*-\\s*[0-9]+') AND
                  CAST(SUBSTRING(COALESCE(product.specifications->>'size', product.specifications->>'Size', product.specifications->>'SIZE', '') FROM '([0-9]+(?:\\.[0-9]+)?)\\s*-') AS NUMERIC) <= :${sizeKey}Num AND
                  CAST(SUBSTRING(COALESCE(product.specifications->>'size', product.specifications->>'Size', product.specifications->>'SIZE', '') FROM '-\\s*([0-9]+(?:\\.[0-9]+)?)') AS NUMERIC) >= :${sizeKey}Num
                ) OR
                product.specifications->>'size' ILIKE :${sizeKey}Pattern OR
                product.specifications->>'Size' ILIKE :${sizeKey}Pattern OR
                product.specifications->>'SIZE' ILIKE :${sizeKey}Pattern
              )`);
              sizeParams[`${sizeKey}Num`] = sizeNum;
              // Pattern: size with word boundaries (not part of another number like "18")
              sizeParams[`${sizeKey}Pattern`] = `%[^0-9]${size}[^0-9]%`;
            }
          });
          
          // Only show products with stock > 0 for selected sizes
          query.andWhere(`(${sizeConditions.join(' OR ')}) AND product.stock > 0`, sizeParams);
          
          // Store selected sizes for post-query filtering
          (query as any).__selectedSizes = attrs.size;
        } else if (attrs.size && !Array.isArray(attrs.size)) {
          // Backward compatibility: single size value
          const sizeNum = parseFloat(attrs.size);
          const conditions: string[] = [];
          const params: Record<string, any> = { size: attrs.size };
          
          // Exact match
          conditions.push(`(
            product.specifications->>'size' = :size OR 
            product.specifications->>'Size' = :size OR 
            product.specifications->>'SIZE' = :size
          )`);
          
          // Range matching for numeric sizes
          if (!isNaN(sizeNum)) {
            params.sizeNum = sizeNum;
            // Check if size is within a range
            conditions.push(`(
              (
                (product.specifications->>'size' ~* '[0-9]+\\s*-\\s*[0-9]+' OR
                 product.specifications->>'Size' ~* '[0-9]+\\s*-\\s*[0-9]+' OR
                 product.specifications->>'SIZE' ~* '[0-9]+\\s*-\\s*[0-9]+') AND
                CAST(SUBSTRING(COALESCE(product.specifications->>'size', product.specifications->>'Size', product.specifications->>'SIZE', '') FROM '([0-9]+(?:\\.[0-9]+)?)\\s*-') AS NUMERIC) <= :sizeNum AND
                CAST(SUBSTRING(COALESCE(product.specifications->>'size', product.specifications->>'Size', product.specifications->>'SIZE', '') FROM '-\\s*([0-9]+(?:\\.[0-9]+)?)') AS NUMERIC) >= :sizeNum
              ) OR
              product.specifications->>'size' ILIKE :sizePattern OR
              product.specifications->>'Size' ILIKE :sizePattern OR
              product.specifications->>'SIZE' ILIKE :sizePattern
            )`);
            // Pattern: size with word boundaries (not part of another number like "18")
            params.sizePattern = `%[^0-9]${attrs.size}[^0-9]%`;
          }
          
          query.andWhere(`(${conditions.join(' OR ')}) AND product.stock > 0`, params);
        }
        
        // Color filter - array support
        if (attrs.color && Array.isArray(attrs.color) && attrs.color.length > 0) {
          const colorConditions = attrs.color.map((color: string, index: number) => 
            `(product.specifications->>'color' = :color${index} OR product.specifications->>'Color' = :color${index} OR product.specifications->>'COLOR' = :color${index})`
          ).join(' OR ');
          
          const colorParams: Record<string, string> = {};
          attrs.color.forEach((color: string, index: number) => {
            colorParams[`color${index}`] = color;
          });
          
          query.andWhere(`(${colorConditions})`, colorParams);
        } else if (attrs.color && !Array.isArray(attrs.color)) {
          // Backward compatibility: single color value
          query.andWhere(
            "(product.specifications->>'color' = :color OR product.specifications->>'Color' = :color OR product.specifications->>'COLOR' = :color)",
            { color: attrs.color }
          );
        }
        
        // Material filter - array support
        if (attrs.material && Array.isArray(attrs.material) && attrs.material.length > 0) {
          const materialConditions = attrs.material.map((material: string, index: number) => 
            `(product.specifications->>'material' = :material${index} OR product.specifications->>'Material' = :material${index} OR product.specifications->>'MATERIAL' = :material${index})`
          ).join(' OR ');
          
          const materialParams: Record<string, string> = {};
          attrs.material.forEach((material: string, index: number) => {
            materialParams[`material${index}`] = material;
          });
          
          query.andWhere(`(${materialConditions})`, materialParams);
        } else if (attrs.material && !Array.isArray(attrs.material)) {
          // Backward compatibility: single material value
          query.andWhere(
            "(product.specifications->>'material' = :material OR product.specifications->>'Material' = :material OR product.specifications->>'MATERIAL' = :material)",
            { material: attrs.material }
          );
        }
      } catch (e) {
        // Invalid JSON, ignore
      }
    }

    // Sorting
    const sort = filters.sort || 'newest';
    switch (sort) {
      case 'price_asc':
        query.orderBy('product.price', 'ASC');
        break;
      case 'price_desc':
        query.orderBy('product.price', 'DESC');
        break;
      case 'newest':
        query.orderBy('product.createdAt', 'DESC');
        break;
      case 'popular':
        query.orderBy('product.totalReviews', 'DESC').addOrderBy('product.averageRating', 'DESC');
        break;
      case 'discount':
        query.orderBy('product.salePrice', 'ASC', 'NULLS LAST');
        break;
      case 'az':
        query.orderBy('product.name', 'ASC');
        break;
      case 'za':
        query.orderBy('product.name', 'DESC');
        break;
      default:
        query.orderBy('product.createdAt', 'DESC');
    }

    // Get total count before pagination
    const total = await query.getCount();

    // Apply pagination
    query.take(limit).skip(offset);

    const products = await query.getMany();
    
    // Helper function to calculate size stock (same as frontend SizeSelector)
    const calculateSizeStock = (sizeString: string | null, size: string): number => {
      if (!sizeString) return 0;
      
      // Parse sizes from string (e.g., "US 8-12" -> ["8", "9", "10", "11", "12"])
      const parseSizes = (str: string): string[] => {
        const match = str.match(/US\s*(\d+)-(\d+)/i);
        if (match) {
          const start = parseInt(match[1], 10);
          const end = parseInt(match[2], 10);
          const sizesArray: string[] = [];
          for (let i = start; i <= end; i++) {
            sizesArray.push(`${i}`);
          }
          return sizesArray;
        }
        const singleMatch = str.match(/US\s*(\d+)/i);
        if (singleMatch) {
          return [singleMatch[1]];
        }
        return [];
      };
      
      // Hash function (same as frontend)
      const hashString = (str: string): number => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return Math.abs(hash);
      };
      
      const availableSizes = parseSizes(sizeString);
      const sizeIndex = availableSizes.indexOf(size);
      
      if (sizeIndex === -1) return 0;
      
      // Same logic as frontend: every 4th size (indices 3, 7, 11, etc.) is out of stock
      const isAvailable = sizeIndex % 4 !== 3;
      
      if (!isAvailable) return 0;
      
      // Stock between 1-15
      const seed = hashString(`${size}-${sizeIndex}`) % 100;
      return (seed % 15) + 1;
    };
    
    // Filter products by size stock if size filter is applied
    let filteredProducts = products;
    if (filters.attributes) {
      try {
        const attrs = JSON.parse(filters.attributes);
        if (attrs.size && Array.isArray(attrs.size) && attrs.size.length > 0) {
          filteredProducts = products.filter(product => {
            const sizeString = product.specifications?.Size || product.specifications?.size || product.specifications?.SIZE || null;
            // Check if at least one selected size has stock > 0
            return attrs.size.some((size: string) => {
              const stock = calculateSizeStock(sizeString, size);
              return stock > 0;
            });
          });
        } else if (attrs.size && !Array.isArray(attrs.size)) {
          filteredProducts = products.filter(product => {
            const sizeString = product.specifications?.Size || product.specifications?.size || product.specifications?.SIZE || null;
            const stock = calculateSizeStock(sizeString, attrs.size);
            return stock > 0;
          });
        }
      } catch (e) {
        // Invalid JSON, ignore
      }
    }
    
    // Convert simple-array string to array
    const processedProducts = filteredProducts.map(product => {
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

    // Recalculate total after filtering by size stock
    const filteredTotal = processedProducts.length;
    // Note: This is approximate since we filtered after pagination
    // For accurate total, we'd need to filter before pagination, but that's more complex
    const adjustedTotal = filteredProducts.length < products.length 
      ? Math.max(0, total - (products.length - filteredProducts.length))
      : total;

    return {
      products: processedProducts,
      total: adjustedTotal,
      page,
      limit,
      totalPages: Math.ceil(adjustedTotal / limit),
    };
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

