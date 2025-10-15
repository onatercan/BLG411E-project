import { Injectable } from '@nestjs/common';
import { User } from 'src/entities/user.entity';

@Injectable()
export class UsersService {
  async findOne(email: string): Promise<User | undefined> {
    throw new Error('Not implemented');
  }
}
