import bcrypt from 'bcrypt';
import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthResponse, LogoutResponse } from '@shared/auth';
import { UsersService } from 'src/users/users.service';
import { User } from 'src/entities/user.entity';
import { RegisterDto, LoginDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService) {}

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findOne(email);
    if (user == undefined) return null;

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) return null;

    return user;
  }

  async register(
    registerDto: RegisterDto,
    res: Response,
  ): Promise<AuthResponse> {
    const { email, password } = registerDto;

    const existingUser = await this.usersService.findOne(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const user = await this.usersService.create({
      email,
      passwordHash,
    });

    const sessionToken = this.generateSessionToken(user);
    res.cookie('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        roles: user.roles,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
      message: 'User registered successfully',
    };
  }

  async login(loginDto: LoginDto, res: Response): Promise<AuthResponse> {
    const { email, password } = loginDto;

    const user = await this.validateUser(email, password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const sessionToken = this.generateSessionToken(user);
    res.cookie('session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        roles: user.roles,
        status: user.status,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
      message: 'Login successful',
    };
  }

  logout(res: Response): LogoutResponse {
    res.clearCookie('session');
    return { message: 'Logout successful' };
  }

  private generateSessionToken(user: User): string {
    return Buffer.from(
      JSON.stringify({
        userId: user.id,
        email: user.email,
        timestamp: Date.now(),
      }),
    ).toString('base64');
  }

  async validateSession(sessionToken: string): Promise<User | null> {
    try {
      const decoded = JSON.parse(
        Buffer.from(sessionToken, 'base64').toString(),
      );
      const user = await this.usersService.findOne(decoded.email);
      return user;
    } catch {
      return null;
    }
  }
}
