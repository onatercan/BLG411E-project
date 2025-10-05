import { Controller, Get, Query } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';

import { ExampleSchema } from '@shared/example';

class ExampleDto extends createZodDto(ExampleSchema) {}

@Controller()
export class AppController {
  @Get()
  getHello(@Query() query: ExampleDto): string {
    return `Hello ${query.name} ${query.age}`;
  }
}
