import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsController, SellersController } from './products.controller';
import { ProductsService } from './products.service';
import { Product } from '../entities/product.entity';
import { Review } from '../entities/review.entity';
import { Seller } from '../entities/seller.entity';
import { User } from '../entities/user.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Review, Seller, User]),
    AuthModule,
  ],
  controllers: [ProductsController, SellersController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}

