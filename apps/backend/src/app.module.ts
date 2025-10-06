import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { CONFIG } from './config';

@Module({
  imports: [TypeOrmModule.forRoot(CONFIG.DATABASE)],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
