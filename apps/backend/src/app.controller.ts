import { Controller, Post, Body } from '@nestjs/common';
import { createZodDto } from 'nestjs-zod';

import { ExampleSchema } from '@shared/example';

class ExampleDto extends createZodDto(ExampleSchema) {}

@Controller()
export class AppController {
  @Post()
  hello(@Body() query: ExampleDto): string {
    return `Hello ${query.name} ${query.age}`;
  }
}
