import type { Request } from 'express';
import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';

import { ExampleSchema } from '@shared/example';
import { User, UserRole } from './entities/user.entity';
import { Roles } from './auth/roles.guard';

class ExampleDto extends createZodDto(ExampleSchema) {}

@Controller()
export class AppController {
  @Post()
  hello(@Body() query: ExampleDto): string {
    return `Hello ${query.name} ${query.age}`;
  }

  @Get('me')
  me(@Req() request: Request): User | null {
    const { user } = request;
    if (user == null)
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    return user;
  }

  @Get('admin-only')
  @Roles(UserRole.ADMIN)
  admin(@Req() request: Request): User | null {
    const { user } = request;
    if (user == null)
      throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    return user;
  }
}
