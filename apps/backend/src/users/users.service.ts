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

  async findAll(
    limit: number = 10,
    offset: number = 0,
  ): Promise<{ users: User[]; total: number }> {
    const [users, total] = await this.usersRepository.findAndCount({
      take: limit,
      skip: offset,
      order: { createdAt: 'DESC' },
    });
    return { users, total };
  }

  async updateLastSeen(userId: string): Promise<void> {
    await this.usersRepository.update(userId, {
      lastSeenAt: new Date(),
    });
  }
}
