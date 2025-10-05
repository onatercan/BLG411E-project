import { Controller, Get, Query } from '@nestjs/common';
import { z } from 'zod';

import { ExampleSchema } from '@shared/example';

type ExampleDto = z.infer<typeof ExampleSchema>;

@Controller()
export class AppController {
  @Get()
  getHello(@Query() query: ExampleDto): string {
    return `Hello ${query.name} ${query.age}`;
  }
}
