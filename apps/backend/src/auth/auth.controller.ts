import {
  Body,
  Controller,
  Get,
  Post,
  Request,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    console.log('registerDto', registerDto);
    return this.authService.register(registerDto, res);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    console.log('loginDto', loginDto);
    return this.authService.login(loginDto, res);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Res({ passthrough: true }) res: Response) {
    console.log('logout');
    return this.authService.logout(res);
  }

  @Get('me')
  async getMe(@Request() req) {
    const sessionToken = req.cookies?.session;
    if (!sessionToken) {
      return { user: null };
    }

    const user = await this.authService.validateSession(sessionToken);
    if (!user) {
      return { user: null };
    }

    const { passwordHash: _, ...userWithoutPassword } = user;
    return {
      user: {
        id: userWithoutPassword.id,
        email: userWithoutPassword.email,
        roles: userWithoutPassword.roles,
        status: userWithoutPassword.status,
        createdAt: userWithoutPassword.createdAt.toISOString(),
        updatedAt: userWithoutPassword.updatedAt.toISOString(),
      },
    };
  }
}
