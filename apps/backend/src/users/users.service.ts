import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User, UserRole, UserStatus } from 'src/entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findOne(email: string): Promise<User | null> {
    return await this.usersRepository.findOne({ where: { email } });
  }

  async create(userData: {
    email: string;
    passwordHash: string;
  }): Promise<User> {
    const user = this.usersRepository.create({
      ...userData,
      roles: [UserRole.CUSTOMER],
      status: UserStatus.ACTIVE,
      passwordChangedAt: new Date(),
    });

    return await this.usersRepository.save(user);
  }
}
