import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CONFIG } from './config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { OrdersModule } from './orders/orders.module';
import { AddressesModule } from './addresses/addresses.module';
import { PaymentMethodsModule } from './payment-methods/payment-methods.module';
import { RafflesModule } from './raffles/raffles.module';
import { BadgesModule } from './badges/badges.module';
import { AuthMiddleware } from './auth/auth.middleware';
import { StripeModule } from './stripe/stripe.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(CONFIG.DATABASE),
    AuthModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    AddressesModule,
    PaymentMethodsModule,
    RafflesModule,
    BadgesModule,
    StripeModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .exclude(
        { path: 'stripe/webhook', method: RequestMethod.POST },
        { path: 'auth/(.*)', method: RequestMethod.ALL },
      )
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
