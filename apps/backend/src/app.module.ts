import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CONFIG } from './config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [TypeOrmModule.forRoot(CONFIG.DATABASE), AuthModule, UsersModule],
  controllers: [],
  providers: [],
})
export class AppModule {}
